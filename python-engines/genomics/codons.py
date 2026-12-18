"""Standard genetic code (NCBI table 1) and coding variant classification."""

from dataclasses import dataclass

STANDARD_CODON_TABLE: dict[str, str] = {
    "TTT": "F", "TTC": "F", "TTA": "L", "TTG": "L",
    "CTT": "L", "CTC": "L", "CTA": "L", "CTG": "L",
    "ATT": "I", "ATC": "I", "ATA": "I", "ATG": "M",
    "GTT": "V", "GTC": "V", "GTA": "V", "GTG": "V",
    "TCT": "S", "TCC": "S", "TCA": "S", "TCG": "S",
    "CCT": "P", "CCC": "P", "CCA": "P", "CCG": "P",
    "ACT": "T", "ACC": "T", "ACA": "T", "ACG": "T",
    "GCT": "A", "GCC": "A", "GCA": "A", "GCG": "A",
    "TAT": "Y", "TAC": "Y", "TAA": "*", "TAG": "*",
    "CAT": "H", "CAC": "H", "CAA": "Q", "CAG": "Q",
    "AAT": "N", "AAC": "N", "AAA": "K", "AAG": "K",
    "GAT": "D", "GAC": "D", "GAA": "E", "GAG": "E",
    "TGT": "C", "TGC": "C", "TGA": "*", "TGG": "W",
    "CGT": "R", "CGC": "R", "CGA": "R", "CGG": "R",
    "AGT": "S", "AGC": "S", "AGA": "R", "AGG": "R",
    "GGT": "G", "GGC": "G", "GGA": "G", "GGG": "G",
}


@dataclass(frozen=True)
class CodingCheck:
    is_coding: bool
    rule_note: str


def resolve_coding_mode(seq_a: str, coding_setting: str) -> CodingCheck:
    """Resolve whether Species A should be annotated as a coding reading frame."""
    if coding_setting == "true":
        return CodingCheck(True, "Forced coding=true; reading frame starts at position 1.")
    if coding_setting == "false":
        return CodingCheck(False, "Forced coding=false; variants annotated as 'unknown'.")

    if len(seq_a) < 6 or len(seq_a) % 3 != 0:
        return CodingCheck(
            False,
            "Auto coding=false: Species A length is not a multiple of 3 (>= 6 bp).",
        )
    if not seq_a.startswith("ATG"):
        return CodingCheck(
            False,
            "Auto coding=false: Species A does not start with 'ATG'.",
        )
    for i in range(0, len(seq_a) - 3, 3):
        codon = seq_a[i : i + 3]
        if STANDARD_CODON_TABLE.get(codon) == "*":
            return CodingCheck(
                False,
                f"Auto coding=false: premature in-frame stop codon '{codon}' at bp {i + 1}.",
            )
    return CodingCheck(
        True,
        "Auto coding=true: length divisible by 3, starts with ATG, no premature internal stop.",
    )


def annotate_snp(seq_a: str, pos_a_1based: int, alt_base: str) -> tuple[str, dict[str, object] | None]:
    """Classify a SNP at 1-based position in Species A using single-variant-per-codon assumption."""
    idx0 = pos_a_1based - 1
    codon_start = (idx0 // 3) * 3
    if codon_start + 3 > len(seq_a):
        return "unknown", None

    codon_ref = seq_a[codon_start : codon_start + 3]
    if "N" in codon_ref or alt_base == "N":
        return "unknown", None

    offset = idx0 - codon_start
    codon_alt = codon_ref[:offset] + alt_base + codon_ref[offset + 1 :]

    aa_ref = STANDARD_CODON_TABLE.get(codon_ref)
    aa_alt = STANDARD_CODON_TABLE.get(codon_alt)
    if aa_ref is None or aa_alt is None:
        return "unknown", None

    codon_number = (idx0 // 3) + 1
    meta: dict[str, object] = {
        "codon_ref": codon_ref,
        "codon_alt": codon_alt,
        "codon_number": codon_number,
        "aa_ref": aa_ref,
        "aa_alt": aa_alt,
    }

    if aa_alt == "*" and aa_ref != "*":
        return "nonsense", meta
    if aa_ref == aa_alt:
        return "synonymous", meta
    return "nonsynonymous", meta
