"""Computational CRISPR-Cas9 guide and mismatch screening engine.

This module is for research candidate prioritization only. It does not predict
experimental activity or establish that a candidate is safe.
"""

from __future__ import annotations

import time
from typing import Dict, Iterable, List, Optional, Tuple


DEFAULT_CONFIG = {
    "cas_system": "SpCas9",
    "pam_pattern": "NGG",
    "guide_length": 20,
    "mismatch_threshold": 4,
}


def reverse_complement(sequence: str) -> str:
    return sequence.translate(str.maketrans("ACGT", "TGCA"))[::-1]


def _remove_whitespace(value: str) -> str:
    return "".join(ch for ch in value if not ch.isspace())


def _normalize_dna(value: object, label: str) -> Tuple[Optional[str], Optional[str]]:
    if not isinstance(value, str):
        return None, f"{label} must be a string"
    normalized = _remove_whitespace(value).upper()
    if not normalized:
        return None, f"{label} must not be empty"
    invalid = sorted(set(normalized) - set("ACGT"))
    if invalid:
        return None, f"{label} contains invalid nucleotide characters: {', '.join(invalid)}"
    return normalized, None


def _parse_fasta(text: str) -> Tuple[List[Tuple[str, str]], Optional[str]]:
    if not isinstance(text, str):
        return [], "reference_sequence must be a string"

    lines = text.splitlines()
    header_indexes = [index for index, line in enumerate(lines) if line.startswith(">")]
    if not header_indexes:
        normalized, error = _normalize_dna(text, "reference_sequence")
        if error:
            return [], error
        return [("reference_1", normalized)], None

    first_header = header_indexes[0]
    if any(line.strip() for line in lines[:first_header]):
        return [], "FASTA sequence data appears before the first header"

    records: List[Tuple[str, str]] = []
    identifier: Optional[str] = None
    chunks: List[str] = []

    for line in lines:
        if line.startswith(">"):
            if identifier is not None:
                sequence = "".join(chunks)
                normalized, error = _normalize_dna(sequence, f"FASTA record {identifier}")
                if error:
                    return [], error
                records.append((identifier, normalized))
            header = line[1:].strip()
            if not header:
                return [], "FASTA header must include a sequence identifier"
            identifier = header.split(maxsplit=1)[0]
            chunks = []
        else:
            if identifier is None:
                if line.strip():
                    return [], "FASTA sequence data appears before the first header"
                continue
            chunks.append(line)

    if identifier is not None:
        sequence = "".join(chunks)
        normalized, error = _normalize_dna(sequence, f"FASTA record {identifier}")
        if error:
            return [], error
        records.append((identifier, normalized))

    if not records:
        return [], "reference_sequence FASTA contains no records"
    return records, None


def _pam_matches(pam: str, pattern: str) -> bool:
    if len(pam) != len(pattern):
        return False
    iupac = {"N": set("ACGT"), "A": set("A"), "C": set("C"),
              "G": set("G"), "T": set("T")}
    return all(base in iupac.get(symbol.upper(), set(symbol.upper()))
               for base, symbol in zip(pam, pattern))


def _longest_homopolymer(sequence: str) -> int:
    longest = run = 0
    previous = ""
    for base in sequence:
        run = run + 1 if base == previous else 1
        longest = max(longest, run)
        previous = base
    return longest


def _homopolymer_runs(sequence: str) -> List[Dict[str, object]]:
    runs: List[Dict[str, object]] = []
    start = 0
    while start < len(sequence):
        end = start + 1
        while end < len(sequence) and sequence[end] == sequence[start]:
            end += 1
        if end - start >= 4:
            runs.append({
                "base": sequence[start],
                "guide_start_0based": start,
                "guide_end_0based": end,
                "guide_start_1based": start + 1,
                "guide_end_1based": end,
                "length": end - start,
            })
        start = end
    return runs


def _low_complexity_regions(sequence: str) -> List[Dict[str, object]]:
    window_size = 5
    max_distinct_bases = 2
    intervals: List[Tuple[int, int]] = []
    for start in range(len(sequence) - window_size + 1):
        if len(set(sequence[start:start + window_size])) > max_distinct_bases:
            continue
        end = start + window_size
        if intervals and start < intervals[-1][1]:
            intervals[-1] = (intervals[-1][0], end)
        else:
            intervals.append((start, end))

    return [
        {
            "guide_start_0based": start,
            "guide_end_0based": end,
            "guide_start_1based": start + 1,
            "guide_end_1based": end,
            "sequence": sequence[start:end],
        }
        for start, end in intervals
    ]


def _sequence_quality(sequence: str) -> Dict[str, object]:
    gc = 100.0 * sum(base in "GC" for base in sequence) / len(sequence)
    unique_fraction = len(set(sequence)) / len(sequence)
    return {
        "gc_content_percentage": round(gc, 2),
        "longest_homopolymer": _longest_homopolymer(sequence),
        "homopolymer_runs": _homopolymer_runs(sequence),
        "low_complexity_regions": _low_complexity_regions(sequence),
        "unique_base_fraction": round(unique_fraction, 4),
    }


def _detect_pam_sites(sequence: str, guide_length: int,
                      identifier: str) -> List[Dict[str, object]]:
    length = len(sequence)
    results: List[Dict[str, object]] = []

    # Forward strand: 20-base protospacer followed immediately by NGG.
    for start in range(0, length - guide_length - 2):
        end = start + guide_length
        pam_start = end
        pam_end = pam_start + 3
        protospacer = sequence[start:end]
        pam = sequence[pam_start:pam_end]
        if _pam_matches(pam, "NGG"):
            results.append({
                "guide_sequence": protospacer,
                "pam": pam,
                "strand": "+",
                "reference_id": identifier,
                "start": start,
                "end": end,
                "pam_start": pam_start,
                "pam_end": pam_end,
            })

    # Reverse strand: find NGG in the reverse complement, then transform
    # coordinates back to the original sequence.
    rc = reverse_complement(sequence)
    for rc_pam_start in range(0, len(rc) - 2):
        rc_protostart = rc_pam_start - guide_length
        rc_pam_end = rc_pam_start + 3
        if rc_protostart < 0:
            continue
        rc_pam = rc[rc_pam_start:rc_pam_end]
        if not _pam_matches(rc_pam, "NGG"):
            continue
        rc_protospacer = rc[rc_protostart:rc_pam_start]
        original_start = length - rc_pam_start
        original_end = length - rc_protostart
        if original_start < 0 or original_end > length or original_start >= original_end:
            continue
        original_pam_start = length - rc_pam_end
        original_pam_end = length - rc_pam_start
        results.append({
            "guide_sequence": rc_protospacer,
            "pam": rc_pam,
            "strand": "-",
            "reference_id": identifier,
            "start": original_start,
            "end": original_end,
            "pam_start": original_pam_start,
            "pam_end": original_pam_end,
        })
    return results


def _mismatch_details(candidate: str, target: str,
                      reference_start: int, strand: str,
                      mismatch_threshold: int) -> Optional[List[Dict[str, object]]]:
    mismatches: List[Dict[str, object]] = []
    for index, (guide_base, reference_base) in enumerate(zip(candidate, target)):
        if guide_base != reference_base:
            reference_0based = (
                reference_start + index if strand == "+"
                else reference_start + len(candidate) - 1 - index
            )
            mismatches.append({
                "guide_position_1based": index + 1,
                "reference_position_0based": reference_0based,
                "reference_position_1based": reference_0based + 1,
                "guide_base": guide_base,
                "reference_base": reference_base,
                "reference_genomic_base": (
                    reference_base if strand == "+"
                    else reference_base.translate(str.maketrans("ACGT", "TGCA"))
                ),
            })
            if len(mismatches) > mismatch_threshold:
                return None
    return mismatches


def _mismatch_distribution(mismatches: List[Dict[str, object]]) -> str:
    positions = [
        int(mismatch["guide_position_1based"])
        for mismatch in mismatches
    ]
    if not positions:
        return "none"
    if len(positions) == 1:
        return "single"
    if any(right - left == 1 for left, right in zip(positions, positions[1:])):
        return "clustered"
    return "dispersed"


def _sequence_quality_flags(quality: Dict[str, object]) -> List[str]:
    flags: List[str] = []
    for run in quality["homopolymer_runs"]:
        flags.append(
            "homopolymer run of {length} {base} bases at guide positions "
            "{start}-{end}".format(
                length=run["length"],
                base=run["base"],
                start=run["guide_start_1based"],
                end=run["guide_end_1based"],
            )
        )
    for region in quality["low_complexity_regions"]:
        flags.append(
            "low-complexity region at guide positions {start}-{end}".format(
                start=region["guide_start_1based"],
                end=region["guide_end_1based"],
            )
        )
    return flags


def _assess_candidate(
    matches: List[Dict[str, object]],
    quality: Dict[str, object],
    analysis_performed: bool,
    analysis_reason: Optional[str],
    target_mapping_status: str,
    mismatch_threshold: int,
    reference_records_examined: int,
) -> Dict[str, object]:
    quality_flags = _sequence_quality_flags(quality)
    compatible_matches = [
        match for match in matches
        if match["pam_compatibility"] == "compatible"
    ]
    high_concern_matches = [
        match for match in compatible_matches
        if match["total_mismatch_count"] <= 1
    ]
    match_evidence = [
        {
            "reference_sequence_id": match["reference_sequence_id"],
            "reference_start_1based": match["reference_start_1based"],
            "reference_end_1based": match["reference_end_1based"],
            "strand": match["strand"],
            "pam_compatibility": match["pam_compatibility"],
            "mismatch_count": match["total_mismatch_count"],
            "mismatch_guide_positions_1based": match[
                "mismatch_positions_guide_1based"
            ],
            "mismatch_distribution": match["mismatch_distribution"],
        }
        for match in matches
    ]

    evidence: Dict[str, object] = {
        "off_target_analysis": "performed" if analysis_performed else "not_performed",
        "reference_records_examined": reference_records_examined,
        "mismatch_threshold": mismatch_threshold if analysis_performed else None,
        "additional_match_count": len(matches),
        "pam_compatible_match_count": len(compatible_matches),
        "pam_incompatible_match_count": len(matches) - len(compatible_matches),
        "matches": match_evidence,
        "sequence_quality_flags": quality_flags,
        "gc_percentage": quality["gc_content_percentage"],
        "intended_target_exclusion": target_mapping_status,
    }

    if not analysis_performed:
        priority = "Unassessed"
        risk = "UNASSESSED"
        explanation = [
            "Reference-based off-target analysis was not performed; this is not a negative search result."
        ]
        if analysis_reason:
            explanation.append(f"Reason: {analysis_reason}.")
    elif high_concern_matches:
        priority = "High computational concern"
        risk = "HIGH RISK"
        explanation = [
            "{} additional PAM-compatible match(es) have 0 or 1 mismatch "
            "within the configured threshold.".format(len(high_concern_matches))
        ]
    elif matches or quality_flags or target_mapping_status == "unresolved":
        priority = "Caution"
        risk = "CAUTION"
        explanation = []
        if matches:
            explanation.append(
                "{} additional matching location(s) were found: {} PAM-compatible "
                "and {} PAM-incompatible.".format(
                    len(matches),
                    len(compatible_matches),
                    len(matches) - len(compatible_matches),
                )
            )
        if quality_flags:
            explanation.append("Sequence-quality flags: " + "; ".join(quality_flags) + ".")
        if target_mapping_status == "unresolved":
            explanation.append(
                "Intended-site exclusion could not be resolved, so reported locations "
                "may include the intended site."
            )
        if not explanation:
            explanation.append(
                "No high-concern compatible-PAM match was detected, but the result "
                "does not meet the higher-priority criteria."
            )
    else:
        priority = "Higher computational priority"
        risk = "LOWER COMPUTATIONAL CONCERN"
        explanation = [
            "No additional matches were detected within the configured reference "
            "scope and mismatch threshold, and no configured homopolymer or "
            "low-complexity flags were found."
        ]

    if quality_flags and not any(
        explanation_item.startswith("Sequence-quality flags:")
        for explanation_item in explanation
    ):
        explanation.append("Sequence-quality flags: " + "; ".join(quality_flags) + ".")

    for item in match_evidence:
        positions = item["mismatch_guide_positions_1based"]
        if positions:
            explanation.append(
                "Match in {record} at {start}-{end} ({strand}) has {count} mismatch(es), "
                "{distribution} at guide position(s) {positions}; PAM is {pam}.".format(
                    record=item["reference_sequence_id"],
                    start=item["reference_start_1based"],
                    end=item["reference_end_1based"],
                    strand=item["strand"],
                    count=item["mismatch_count"],
                    distribution=item["mismatch_distribution"],
                    positions=", ".join(str(position) for position in positions),
                    pam=item["pam_compatibility"],
                )
            )
        else:
            explanation.append(
                "Match in {record} at {start}-{end} ({strand}) has 0 mismatches; "
                "PAM is {pam}.".format(
                    record=item["reference_sequence_id"],
                    start=item["reference_start_1based"],
                    end=item["reference_end_1based"],
                    strand=item["strand"],
                    pam=item["pam_compatibility"],
                )
            )

    return {
        "risk_category": risk,
        "computational_priority": priority,
        "risk_explanation": explanation,
        "risk_evidence": evidence,
    }


def _resolve_target_mapping(
    target_sequence: str,
    reference_records: List[Tuple[str, str]],
    config: Dict[str, object],
) -> Tuple[Optional[Dict[str, object]], Optional[str], str]:
    reference_id = config.get("target_reference_id")
    target_start = config.get("target_start_0based")
    target_strand = config.get("target_sequence_strand", "+")
    mapping_requested = any(
        key in config
        for key in ("target_reference_id", "target_start_0based", "target_sequence_strand")
    )

    if mapping_requested:
        if not isinstance(reference_id, str) or not reference_id:
            return None, "target_reference_id is required for an explicit target mapping", "invalid"
        if (not isinstance(target_start, int) or isinstance(target_start, bool)
                or target_start < 0):
            return None, "target_start_0based must be a non-negative integer", "invalid"
        if target_strand not in ("+", "-"):
            return None, "target_sequence_strand must be '+' or '-'", "invalid"
        matching_records = [
            record_sequence for record_id, record_sequence in reference_records
            if record_id == reference_id
        ]
        if len(matching_records) != 1:
            return None, (
                f"target_reference_id {reference_id!r} must identify exactly one reference record"
            ), "invalid"
        if target_start + len(target_sequence) > len(matching_records[0]):
            return None, "configured target interval exceeds its reference record", "invalid"
        return {
            "reference_id": reference_id,
            "start": target_start,
            "sequence_strand": target_strand,
        }, None, "configured"

    reverse_target = reverse_complement(target_sequence)
    possible_mappings = set()
    for record_id, record_sequence in reference_records:
        for target, sequence_strand in (
            (target_sequence, "+"),
            (reverse_target, "-"),
        ):
            offset = record_sequence.find(target)
            while offset != -1:
                possible_mappings.add((record_id, offset, sequence_strand))
                offset = record_sequence.find(target, offset + 1)

    if len(possible_mappings) == 1:
        record_id, offset, sequence_strand = next(iter(possible_mappings))
        return {
            "reference_id": record_id,
            "start": offset,
            "sequence_strand": sequence_strand,
        }, None, "inferred"
    if not possible_mappings:
        return None, (
            "Target sequence was not found exactly in the supplied reference; "
            "intended-site exclusion could not be resolved"
        ), "unresolved"
    return None, (
        "Target sequence has multiple possible reference locations; configure "
        "target_reference_id and target_start_0based to exclude the intended site"
    ), "unresolved"


def _map_intended_location(
    candidate: Dict[str, object],
    target_length: int,
    target_mapping: Dict[str, object],
) -> Tuple[str, int, int, str]:
    position = candidate["position"]
    start = int(position["start_0based"])
    end = int(position["end_0based"])
    offset = int(target_mapping["start"])
    sequence_strand = str(target_mapping["sequence_strand"])
    guide_strand = str(candidate["strand"])

    if sequence_strand == "+":
        reference_start = offset + start
        reference_end = offset + end
        reference_strand = guide_strand
    else:
        reference_start = offset + target_length - end
        reference_end = offset + target_length - start
        reference_strand = "+" if guide_strand == "-" else "-"
    return (
        str(target_mapping["reference_id"]),
        reference_start,
        reference_end,
        reference_strand,
    )


def _search_off_targets(candidate: Dict[str, object],
                        reference_records: List[Tuple[str, str]],
                        mismatch_threshold: int,
                        intended_location: Optional[Tuple[str, int, int, str]]
                        ) -> Tuple[List[Dict[str, object]], int, int]:
    guide = str(candidate["guide_sequence"])
    guide_length = len(guide)
    matches: List[Dict[str, object]] = []
    positions_searched = 0
    intended_matches_excluded = 0
    seen = set()

    for identifier, sequence in reference_records:
        for start in range(0, len(sequence) - guide_length + 1):
            window = sequence[start:start + guide_length]
            positions_searched += 2

            plus_pam_start = start + guide_length
            plus_pam_end = plus_pam_start + 3
            plus_pam = ""
            if plus_pam_end <= len(sequence):
                plus_pam = sequence[plus_pam_start:plus_pam_end]
            plus_compatibility = (
                "compatible" if _pam_matches(plus_pam, "NGG") else "incompatible"
            )
            plus_mismatches = _mismatch_details(
                guide, window, start, "+", mismatch_threshold
            )
            if plus_mismatches is not None:
                key = (identifier, start, start + guide_length, "+")
                if key not in seen:
                    seen.add(key)
                    if key == intended_location:
                        intended_matches_excluded += 1
                    else:
                        matches.append({
                            "candidate_guide_id": candidate["guide_id"],
                            "reference_sequence_id": identifier,
                            "reference_start_0based": start,
                            "reference_end_0based": start + guide_length,
                            "reference_start_1based": start + 1,
                            "reference_end_1based": start + guide_length,
                            "strand": "+",
                            "reference_target_sequence": window,
                            "reference_genomic_sequence": window,
                            "candidate_guide_sequence": guide,
                            "pam_sequence": plus_pam,
                            "pam_compatibility": plus_compatibility,
                            "pam_start_0based": (
                                plus_pam_start if plus_pam else None
                            ),
                            "pam_end_0based": plus_pam_end if plus_pam else None,
                            "pam_start_1based": (
                                plus_pam_start + 1 if plus_pam else None
                            ),
                            "pam_end_1based": plus_pam_end if plus_pam else None,
                            "total_mismatch_count": len(plus_mismatches),
                            "mismatch_coordinates": plus_mismatches,
                            "mismatch_positions_guide_1based": [
                                mismatch["guide_position_1based"]
                                for mismatch in plus_mismatches
                            ],
                            "mismatch_distribution": _mismatch_distribution(
                                plus_mismatches
                            ),
                            "risk_category": (
                                "HIGH RISK"
                                if plus_compatibility == "compatible"
                                and len(plus_mismatches) <= 1
                                else "CAUTION"
                            ),
                        })

            minus_pam_start = start - 3
            minus_pam_end = start
            minus_pam = ""
            if minus_pam_start >= 0:
                minus_pam = reverse_complement(sequence[minus_pam_start:minus_pam_end])
            minus_compatibility = (
                "compatible" if _pam_matches(minus_pam, "NGG") else "incompatible"
            )
            target = reverse_complement(window)
            minus_mismatches = _mismatch_details(
                guide, target, start, "-", mismatch_threshold
            )
            if minus_mismatches is not None:
                key = (identifier, start, start + guide_length, "-")
                if key not in seen:
                    seen.add(key)
                    if key == intended_location:
                        intended_matches_excluded += 1
                    else:
                        matches.append({
                            "candidate_guide_id": candidate["guide_id"],
                            "reference_sequence_id": identifier,
                            "reference_start_0based": start,
                            "reference_end_0based": start + guide_length,
                            "reference_start_1based": start + 1,
                            "reference_end_1based": start + guide_length,
                            "strand": "-",
                            "reference_target_sequence": target,
                            "reference_genomic_sequence": window,
                            "candidate_guide_sequence": guide,
                            "pam_sequence": minus_pam,
                            "pam_compatibility": minus_compatibility,
                            "pam_start_0based": (
                                minus_pam_start if minus_pam else None
                            ),
                            "pam_end_0based": (
                                minus_pam_end if minus_pam else None
                            ),
                            "pam_start_1based": (
                                minus_pam_start + 1 if minus_pam else None
                            ),
                            "pam_end_1based": (
                                minus_pam_end if minus_pam else None
                            ),
                            "total_mismatch_count": len(minus_mismatches),
                            "mismatch_coordinates": minus_mismatches,
                            "mismatch_positions_guide_1based": [
                                mismatch["guide_position_1based"]
                                for mismatch in minus_mismatches
                            ],
                            "mismatch_distribution": _mismatch_distribution(
                                minus_mismatches
                            ),
                            "risk_category": (
                                "HIGH RISK"
                                if minus_compatibility == "compatible"
                                and len(minus_mismatches) <= 1
                                else "CAUTION"
                            ),
                        })

    return matches, positions_searched, intended_matches_excluded


def analyze_crispr(sequence: object, reference_sequence: object = None,
                   config: object = None) -> Dict[str, object]:
    """Analyze a DNA target and optionally scan supplied reference records."""
    started = time.perf_counter()

    normalized_sequence, sequence_error = _normalize_dna(sequence, "sequence")
    if sequence_error:
        return {
            "status": "error",
            "module": "crispr",
            "pam_sites_found": 0,
            "guides_generated": 0,
            "guides": [],
            "off_target_summary": {"analysis_error": sequence_error},
            "execution_time_ms": round((time.perf_counter() - started) * 1000, 3),
        }

    if config is None:
        effective_config = dict(DEFAULT_CONFIG)
    elif isinstance(config, dict):
        effective_config = dict(DEFAULT_CONFIG)
        effective_config.update(config)
    else:
        effective_config = dict(DEFAULT_CONFIG)
        return {
            "status": "error",
            "module": "crispr",
            "pam_sites_found": 0,
            "guides_generated": 0,
            "guides": [],
            "off_target_summary": {"analysis_error": "config must be a dictionary"},
            "execution_time_ms": round((time.perf_counter() - started) * 1000, 3),
        }

    cas_system = str(effective_config["cas_system"])
    pam_pattern = str(effective_config["pam_pattern"]).upper()
    guide_length = effective_config["guide_length"]
    mismatch_threshold = effective_config["mismatch_threshold"]
    if cas_system != "SpCas9" or pam_pattern != "NGG":
        return {
            "status": "error",
            "module": "crispr",
            "pam_sites_found": 0,
            "guides_generated": 0,
            "guides": [],
            "off_target_summary": {
                "analysis_error": "Only documented SpCas9 with PAM pattern NGG is supported"
            },
            "execution_time_ms": round((time.perf_counter() - started) * 1000, 3),
        }
    if not isinstance(guide_length, int) or isinstance(guide_length, bool) or guide_length < 1:
        return {
            "status": "error",
            "module": "crispr",
            "pam_sites_found": 0,
            "guides_generated": 0,
            "guides": [],
            "off_target_summary": {"analysis_error": "guide_length must be a positive integer"},
            "execution_time_ms": round((time.perf_counter() - started) * 1000, 3),
        }
    if (not isinstance(mismatch_threshold, int)
            or isinstance(mismatch_threshold, bool)
            or mismatch_threshold < 0
            or mismatch_threshold > guide_length):
        return {
            "status": "error",
            "module": "crispr",
            "pam_sites_found": 0,
            "guides_generated": 0,
            "guides": [],
            "off_target_summary": {
                "analysis_error": "mismatch_threshold must be an integer between 0 and guide_length"
            },
            "execution_time_ms": round((time.perf_counter() - started) * 1000, 3),
        }

    target_records = [("target_1", normalized_sequence)]
    pam_sites = _detect_pam_sites(normalized_sequence, guide_length, "target_1")

    reference_records: List[Tuple[str, str]] = []
    reference_error: Optional[str] = None
    if reference_sequence is not None:
        if not isinstance(reference_sequence, str):
            reference_error = "reference_sequence must be a string"
        else:
            reference_records, reference_error = _parse_fasta(reference_sequence)

    target_mapping: Optional[Dict[str, object]] = None
    target_mapping_status = "unresolved"
    target_mapping_reason: Optional[str] = None
    if reference_records and not reference_error:
        target_mapping, target_mapping_reason, target_mapping_status = (
            _resolve_target_mapping(
                normalized_sequence, reference_records, effective_config
            )
        )
        if target_mapping_status == "invalid":
            reference_error = target_mapping_reason

    guides: List[Dict[str, object]] = []
    reference_positions_searched = 0
    potential_matches = 0
    excluded_intended_matches = 0
    off_target_search_runtime_seconds = 0.0

    for index, site in enumerate(pam_sites, start=1):
        protospacer_start = int(site["start"])
        protospacer_end = int(site["end"])
        pam_start = int(site["pam_start"])
        pam_end = int(site["pam_end"])
        protospacer_position = {
            "start_0based": protospacer_start,
            "end_0based": protospacer_end,
            "start_1based": protospacer_start + 1,
            "end_1based": protospacer_end,
        }
        pam_position = {
            "start_0based": pam_start,
            "end_0based": pam_end,
            "start_1based": pam_start + 1,
            "end_1based": pam_end,
        }
        candidate: Dict[str, object] = {
            "guide_id": f"guide_{index:03d}",
            "guide_sequence": site["guide_sequence"],
            "guide_length": guide_length,
            "gc_percentage": round(
                100.0 * sum(base in "GC" for base in str(site["guide_sequence"])) / guide_length,
                2,
            ),
            "pam": site["pam"],
            "pam_compatibility": "compatible",
            "strand": site["strand"],
            "candidate_status": "valid",
            "position": protospacer_position,
            "protospacer_position": protospacer_position,
            "pam_position": pam_position,
            "on_target_score": None,
            "on_target_score_method": "Not implemented",
            "sequence_quality": _sequence_quality(str(site["guide_sequence"])),
        }

        if reference_records and not reference_error:
            intended_location = (
                _map_intended_location(
                    candidate, len(normalized_sequence), target_mapping
                )
                if target_mapping is not None else None
            )
            search_started = time.perf_counter()
            matches, positions, excluded = _search_off_targets(
                candidate,
                reference_records,
                mismatch_threshold,
                intended_location,
            )
            off_target_search_runtime_seconds += time.perf_counter() - search_started
            reference_positions_searched += positions
            potential_matches += len(matches)
            excluded_intended_matches += excluded
        else:
            matches = []

        candidate["off_target_matches"] = matches
        candidate["off_target_count"] = len(matches)
        candidate["mismatch_coordinates"] = [
            mismatch
            for match in matches
            for mismatch in match["mismatch_coordinates"]
        ]
        candidate_assessment = _assess_candidate(
            matches=matches,
            quality=candidate["sequence_quality"],
            analysis_performed=bool(reference_records and not reference_error),
            analysis_reason=(
                reference_error
                if reference_error
                else "Reference genome not supplied"
                if reference_sequence is None
                else None
            ),
            target_mapping_status=target_mapping_status,
            mismatch_threshold=mismatch_threshold,
            reference_records_examined=(
                len(reference_records) if not reference_error else 0
            ),
        )
        candidate.update(candidate_assessment)
        guides.append(candidate)

    search_runtime_ms = round(off_target_search_runtime_seconds * 1000, 3)

    if reference_sequence is None:
        off_target_summary: Dict[str, object] = {
            "off_target_analysis": "not_performed",
            "reason": "Reference genome not supplied",
            "note": "Genome-wide off-target safety cannot be established.",
        }
    elif reference_error:
        off_target_summary = {
            "off_target_analysis": "not_performed",
            "reason": reference_error,
        }
    else:
        off_target_summary = {
            "off_target_analysis": "performed",
            "reference_records_examined": len(reference_records),
            "reference_positions_searched": reference_positions_searched,
            "potential_off_target_matches": potential_matches,
            "off_target_search_runtime_ms": search_runtime_ms,
            "mismatch_threshold": mismatch_threshold,
            "search_scope": "Only the supplied reference sequence/FASTA records were searched.",
            "intended_target_exclusion": target_mapping_status,
            "excluded_intended_target_matches": excluded_intended_matches,
        }
        if target_mapping_reason:
            off_target_summary["intended_target_exclusion_reason"] = target_mapping_reason

    priority_order = {
        "Higher computational priority": 0,
        "Caution": 1,
        "High computational concern": 2,
        "Unassessed": 3,
    }
    ranked_guides = sorted(
        guides,
        key=lambda guide: priority_order[guide["computational_priority"]],
    )

    if reference_records and not reference_error:
        off_target_summary["candidate_ranking"] = [
            {
                "rank": rank,
                "guide_id": guide["guide_id"],
                "risk_category": guide["risk_category"],
                "computational_priority": guide["computational_priority"],
                "risk_explanation": guide["risk_explanation"],
            }
            for rank, guide in enumerate(ranked_guides, start=1)
        ]
        off_target_summary["candidate_ranking_method"] = (
            "Priority categories are ordered as higher computational priority, "
            "caution, then high computational concern; unassessed candidates are "
            "last. Ties preserve PAM discovery order. No numerical weights or scores are used."
        )

    off_target_summary["pam_sites_detected"] = len(pam_sites)
    off_target_summary["guides_generated"] = len(guides)

    return {
        "status": "success",
        "module": "crispr",
        "pam_sites_found": len(pam_sites),
        "guides_generated": len(guides),
        "guides": ranked_guides,
        "off_target_summary": off_target_summary,
        "execution_time_ms": round((time.perf_counter() - started) * 1000, 3),
    }
