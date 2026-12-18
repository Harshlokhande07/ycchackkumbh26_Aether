"""Variant calling, indel left-normalization, and conservation region extraction."""

from typing import Any

from codons import annotate_snp, resolve_coding_mode


def _left_align_insertion(seq_a: str, pos_after_a: int, ins_seq: str) -> tuple[int, str]:
    """Shift an insertion to its leftmost equivalent position in Species A."""
    pos = pos_after_a
    seq = ins_seq
    while pos >= 1 and seq[-1] == seq_a[pos - 1]:
        seq = seq_a[pos - 1] + seq[:-1]
        pos -= 1
    return pos, seq


def _left_align_deletion(seq_a: str, start_a: int, del_seq: str) -> tuple[int, int, str]:
    """Shift a deletion to its leftmost equivalent 1-based [start_a, end_a] in Species A."""
    start = start_a
    seq = del_seq
    while start > 1 and seq[-1] == seq_a[start - 2]:
        seq = seq_a[start - 2] + seq[:-1]
        start -= 1
    return start, start + len(seq) - 1, seq


def _flanking_context(seq_a: str, pos_1based: int, radius: int = 3) -> str:
    idx = max(0, pos_1based - 1)
    lo = max(0, idx - radius)
    hi = min(len(seq_a), idx + radius + 1)
    return seq_a[lo:hi]


def call_variants_and_conservation(
    seq_a: str,
    seq_b: str,
    aligned_a: str,
    aligned_b: str,
    min_conserved_length: int = 10,
    coding: str = "auto",
) -> dict[str, Any]:
    """Call SNPs, indels, conservation regions, and identity stats from an alignment."""
    coding_check = resolve_coding_mode(seq_a, coding)

    variants: list[dict[str, Any]] = []
    conserved_regions: list[dict[str, int]] = []
    variable_regions: list[dict[str, int]] = []

    pos_a = 0
    pos_b = 0
    matches = 0
    mismatches = 0
    gap_columns = 0
    gap_events = 0
    snps = 0
    insertions = 0
    deletions = 0

    run_start_a: int | None = None
    run_len = 0
    var_start_a: int | None = None

    total_cols = len(aligned_a)
    col = 0
    variant_idx = 0

    def close_conserved_run() -> None:
        nonlocal run_start_a, run_len
        if run_start_a is not None and run_len >= min_conserved_length:
            conserved_regions.append(
                {
                    "start_a": run_start_a,
                    "end_a": run_start_a + run_len - 1,
                    "length": run_len,
                }
            )
        run_start_a = None
        run_len = 0

    while col < total_cols:
        ca = aligned_a[col]
        cb = aligned_b[col]

        if ca != "-" and cb != "-":
            pos_a += 1
            pos_b += 1
            if ca == cb:
                matches += 1
                if run_start_a is None:
                    run_start_a = pos_a
                run_len += 1
                if var_start_a is not None:
                    variable_regions.append(
                        {"start_a": var_start_a, "end_a": pos_a - 1, "length": pos_a - var_start_a}
                    )
                    var_start_a = None
            else:
                close_conserved_run()
                if var_start_a is None:
                    var_start_a = pos_a
                mismatches += 1
                snps += 1
                variant_idx += 1
                if coding_check.is_coding:
                    ann, codon_meta = annotate_snp(seq_a, pos_a, cb)
                else:
                    ann, codon_meta = "unknown", None

                entry: dict[str, Any] = {
                    "id": f"var_{variant_idx:03d}",
                    "type": "SNP",
                    "position": pos_a,
                    "position_a": pos_a,
                    "end_a": pos_a,
                    "position_b": pos_b,
                    "alignment_column": col + 1,
                    "ref": ca,
                    "alt": cb,
                    "length": 1,
                    "annotation": ann,
                    "context": _flanking_context(seq_a, pos_a),
                }
                if codon_meta is not None:
                    entry["codon_detail"] = codon_meta
                variants.append(entry)
            col += 1
            continue

        # Gap event (merge consecutive gap columns of the same type)
        close_conserved_run()
        gap_events += 1
        col_start_1based = col + 1

        if ca == "-":
            # Insertion in Species B relative to Species A
            ins_bases: list[str] = []
            start_pos_b = pos_b + 1
            while col < total_cols and aligned_a[col] == "-" and aligned_b[col] != "-":
                pos_b += 1
                gap_columns += 1
                ins_bases.append(aligned_b[col])
                col += 1

            raw_ins = "".join(ins_bases)
            norm_pos_a, norm_ins = _left_align_insertion(seq_a, pos_a, raw_ins)
            if var_start_a is None:
                var_start_a = max(1, norm_pos_a)
            insertions += 1
            variant_idx += 1
            ann = (
                "unknown"
                if not coding_check.is_coding
                else ("frameshift" if len(norm_ins) % 3 != 0 else "inframe_indel")
            )
            variants.append(
                {
                    "id": f"var_{variant_idx:03d}",
                    "type": "INSERTION",
                    "position": norm_pos_a,
                    "position_a": norm_pos_a,
                    "end_a": norm_pos_a,
                    "position_b": start_pos_b,
                    "alignment_column": col_start_1based,
                    "ref": "-",
                    "alt": norm_ins,
                    "length": len(norm_ins),
                    "annotation": ann,
                    "context": _flanking_context(seq_a, max(1, norm_pos_a)),
                }
            )
        else:
            # Deletion in Species B (bases present in Species A, gap in B)
            del_bases: list[str] = []
            start_pos_a = pos_a + 1
            while col < total_cols and aligned_b[col] == "-" and aligned_a[col] != "-":
                pos_a += 1
                gap_columns += 1
                del_bases.append(aligned_a[col])
                col += 1

            raw_del = "".join(del_bases)
            norm_start_a, norm_end_a, norm_del = _left_align_deletion(
                seq_a, start_pos_a, raw_del
            )
            if var_start_a is None:
                var_start_a = norm_start_a
            deletions += 1
            variant_idx += 1
            ann = (
                "unknown"
                if not coding_check.is_coding
                else ("frameshift" if len(norm_del) % 3 != 0 else "inframe_indel")
            )
            variants.append(
                {
                    "id": f"var_{variant_idx:03d}",
                    "type": "DELETION",
                    "position": norm_start_a,
                    "position_a": norm_start_a,
                    "end_a": norm_end_a,
                    "position_b": pos_b,
                    "alignment_column": col_start_1based,
                    "ref": norm_del,
                    "alt": "-",
                    "length": len(norm_del),
                    "annotation": ann,
                    "context": _flanking_context(seq_a, norm_start_a),
                }
            )

    close_conserved_run()
    if var_start_a is not None:
        variable_regions.append(
            {"start_a": var_start_a, "end_a": len(seq_a), "length": len(seq_a) - var_start_a + 1}
        )

    aligned_pairs = matches + mismatches
    id_over_cols = round(100.0 * matches / total_cols, 2) if total_cols > 0 else 0.0
    id_over_pairs = round(100.0 * matches / aligned_pairs, 2) if aligned_pairs > 0 else 0.0
    coverage_pct = round(100.0 * aligned_pairs / total_cols, 2) if total_cols > 0 else 0.0

    return {
        "coding_rule": coding_check.rule_note,
        "identity": {
            "over_alignment_columns": id_over_cols,
            "over_aligned_pairs": id_over_pairs,
            "matches": matches,
            "mismatches": mismatches,
            "gap_columns": gap_columns,
            "gap_events": gap_events,
        },
        "coverage_percentage": coverage_pct,
        "counts": {
            "snps": snps,
            "insertions": insertions,
            "deletions": deletions,
            "matches": matches,
            "mismatches": mismatches,
            "gap_columns": gap_columns,
        },
        "variants": variants,
        "conserved_regions": conserved_regions,
        "variable_regions": variable_regions,
    }
