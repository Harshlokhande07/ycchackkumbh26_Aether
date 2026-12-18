"""Reference Comparative Genomics engine (Harsh), transparent simplified model."""

import time
from typing import Any

from alignment import align_global
from fasta import parse_fasta_single
from variants import call_variants_and_conservation


def analyze_genomics(config: dict[str, Any]) -> dict[str, Any]:
    """Run comparative genomics alignment, variant calling, and conservation analysis."""
    start_ns = time.perf_counter_ns()

    species_a = str(config.get("species_a", "Species A")).strip()
    species_b = str(config.get("species_b", "Species B")).strip()

    parsed_a = parse_fasta_single(str(config.get("sequence_a", "")), "sequence_a", species_a)
    parsed_b = parse_fasta_single(str(config.get("sequence_b", "")), "sequence_b", species_b)

    match = int(config.get("match", 2))
    mismatch = int(config.get("mismatch", -1))
    gap_open = int(config.get("gap_open", -5))
    gap_extend = int(config.get("gap_extend", -1))
    min_conserved_length = int(config.get("min_conserved_length", 10))
    coding = str(config.get("coding", "auto"))

    aln = align_global(
        parsed_a.sequence,
        parsed_b.sequence,
        match=match,
        mismatch=mismatch,
        gap_open=gap_open,
        gap_extend=gap_extend,
    )

    vc = call_variants_and_conservation(
        parsed_a.sequence,
        parsed_b.sequence,
        aln.aligned_a,
        aln.aligned_b,
        min_conserved_length=min_conserved_length,
        coding=coding,
    )

    warnings = list(parsed_a.warnings) + list(parsed_b.warnings)
    if aln.method == "banded":
        warnings.append(
            f"Large sequence pair ({parsed_a.length}x{parsed_b.length} bp); used banded global alignment (band width {aln.band_width})."
        )

    counts = vc["counts"]
    identity = vc["identity"]
    summary = (
        f"Global {aln.method} alignment of {species_a} ({parsed_a.length} bp) vs "
        f"{species_b} ({parsed_b.length} bp) yielded score {aln.alignment_score}, "
        f"{identity['over_aligned_pairs']}% identity over aligned pairs "
        f"({identity['over_alignment_columns']}% over all columns), "
        f"{counts['snps']} SNP(s), {counts['insertions']} insertion(s), and {counts['deletions']} deletion(s)."
    )

    engine_time_ms = round((time.perf_counter_ns() - start_ns) / 1_000_000.0, 3)

    return {
        "provenance": "computed",
        "reference_implementation": "Reference implementation (Harsh), transparent simplified model.",
        "species_a": species_a,
        "species_b": species_b,
        "sequence_info": {
            "sequence_a": {
                "name": parsed_a.name,
                "length": parsed_a.length,
                "gc_percent": parsed_a.gc_percent,
                "n_count": parsed_a.n_count,
            },
            "sequence_b": {
                "name": parsed_b.name,
                "length": parsed_b.length,
                "gc_percent": parsed_b.gc_percent,
                "n_count": parsed_b.n_count,
            },
        },
        "parameters": {
            "mode": str(config.get("mode", "global")),
            "match": match,
            "mismatch": mismatch,
            "gap_open": gap_open,
            "gap_extend": gap_extend,
            "min_conserved_length": min_conserved_length,
            "coding": coding,
            "genetic_code": int(config.get("genetic_code", 1)),
        },
        "method": aln.method,
        "coordinate_convention": (
            "Reference = Species A. Coordinates are 1-based on ungapped Species A; "
            "indels are merged across consecutive gap columns and left-aligned in repeats."
        ),
        "alignment": {
            "aligned_a": aln.aligned_a,
            "aligned_b": aln.aligned_b,
            "midline": aln.midline,
            "length": len(aln.aligned_a),
            "identity_percent": identity["over_alignment_columns"],
            "method": aln.method,
        },
        "alignment_score": aln.alignment_score,
        "identity": identity,
        "coverage_percentage": vc["coverage_percentage"],
        "counts": counts,
        "variants": vc["variants"],
        "conserved_regions": vc["conserved_regions"],
        "variable_regions": vc["variable_regions"],
        "summary": summary,
        "warnings": warnings,
        "assumptions": [
            vc["coding_rule"],
            "Single-variant-per-codon assumption used when annotating coding SNPs.",
            "Consecutive mismatches remain individual SNPs (no MNP merging).",
        ],
        "limitations": [
            "Pairwise global alignment only; structural rearrangements/inversions are not modeled.",
            "Conserved regions reflect sequence identity only and do not establish functional gene status.",
            "Reference implementation (Harsh), transparent simplified model.",
        ],
        "engine_time_ms": engine_time_ms,
    }
