import random
import time

import pytest
from fastapi.testclient import TestClient

from alignment import align_global, score_alignment
from app import app
from genomics import analyze_genomics

client = TestClient(app)


def _generate_nonrepetitive_dna(length: int, seed: int) -> str:
    rng = random.Random(seed)
    return "".join(rng.choice("ACGT") for _ in range(length))


def test_identical_sequences_give_100_percent_and_zero_variants() -> None:
    seq = _generate_nonrepetitive_dna(60, seed=101)
    res = analyze_genomics(
        {
            "species_a": "A",
            "species_b": "B",
            "sequence_a": seq,
            "sequence_b": seq,
            "min_conserved_length": 10,
        }
    )
    assert res["identity"]["over_alignment_columns"] == 100.0
    assert res["identity"]["over_aligned_pairs"] == 100.0
    assert res["variants"] == []
    assert res["conserved_regions"] == [{"start_a": 1, "end_a": 60, "length": 60}]
    assert "demo" not in res
    assert res["provenance"] == "computed"


def test_unseen_planted_snp_insertion_and_deletion_coordinates() -> None:
    rng = random.Random(2026)
    base = [rng.choice("ACGT") for _ in range(90)]
    # Plant a SNP at 1-based pos 15 (0-based 14), a 3-bp deletion at pos 40..42 (0-based 39..41),
    # and a 4-bp insertion after pos 70.
    alt_of = {"A": "C", "C": "G", "G": "T", "T": "A"}
    # Ensure non-repetitive boundaries around the 3-bp deletion (pos 40..42)
    base[38] = "C"
    base[39] = "A"
    base[40] = "G"
    base[41] = "T"
    base[42] = "G"
    seq_a = "".join(base)

    # Construct seq_b from seq_a with exact edits (choose non-matching bases to avoid repeat ambiguity)
    b_list = list(base)
    snp_alt = alt_of[b_list[14]]
    b_list[14] = snp_alt

    # Build seq_b: [0..39) + skip [39..42) + [42..70) + insert "TGAC" + [70..90)
    ins_seq = "TGAC"
    # Ensure ins_seq doesn't match neighbor bases to avoid repeat shift
    if ins_seq[-1] == seq_a[69]:
        ins_seq = "CAGT"
    if ins_seq[-1] == seq_a[69]:
        ins_seq = "GTCA"

    seq_b = (
        "".join(b_list[:39])
        + "".join(b_list[42:70])
        + ins_seq
        + "".join(b_list[70:])
    )

    res = analyze_genomics(
        {
            "species_a": "Ref",
            "species_b": "Query",
            "sequence_a": seq_a,
            "sequence_b": seq_b,
            "coding": "false",
        }
    )

    types = [v["type"] for v in res["variants"]]
    assert types.count("SNP") == 1
    assert types.count("DELETION") == 1
    assert types.count("INSERTION") == 1

    snp = next(v for v in res["variants"] if v["type"] == "SNP")
    assert snp["position_a"] == 15
    assert snp["ref"] == seq_a[14]
    assert snp["alt"] == snp_alt

    dele = next(v for v in res["variants"] if v["type"] == "DELETION")
    assert dele["length"] == 3
    assert dele["ref"] == seq_a[39:42]

    ins = next(v for v in res["variants"] if v["type"] == "INSERTION")
    assert ins["length"] == 4
    assert ins["alt"] == ins_seq


def test_alignment_score_matches_recomputed_and_ungapping_reproduces_originals() -> None:
    seq_a = _generate_nonrepetitive_dna(120, seed=7)
    seq_b = seq_a[:30] + "TTTT" + seq_a[35:90] + alt_base(seq_a[90]) + seq_a[91:]
    aln = align_global(seq_a, seq_b, match=2, mismatch=-1, gap_open=-5, gap_extend=-1)

    assert len(aln.aligned_a) == len(aln.aligned_b)
    assert aln.aligned_a.replace("-", "") == seq_a
    assert aln.aligned_b.replace("-", "") == seq_b
    recomputed = score_alignment(
        aln.aligned_a, aln.aligned_b, match=2, mismatch=-1, gap_open=-5, gap_extend=-1
    )
    assert recomputed == aln.alignment_score


def alt_base(b: str) -> str:
    return {"A": "G", "G": "A", "C": "T", "T": "C"}[b]


def test_determinism_same_input_identical_output() -> None:
    seq_a = _generate_nonrepetitive_dna(50, seed=11)
    seq_b = _generate_nonrepetitive_dna(48, seed=12)
    r1 = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b})
    r2 = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b})
    assert r1["alignment"] == r2["alignment"]
    assert r1["variants"] == r2["variants"]


def test_substrings_and_five_base_affine_insertion_as_one_event() -> None:
    core = "ACGTACGTACGT"
    seq_a = core + core
    seq_b = core + "TTTTT" + core
    res = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b})
    ins = [v for v in res["variants"] if v["type"] == "INSERTION"]
    assert len(ins) == 1
    assert ins[0]["length"] == 5
    assert ins[0]["alt"] == "TTTTT"

    # Substring A inside B
    sub_res = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": core, "sequence_b": "GGGG" + core})
    assert sub_res["counts"]["insertions"] == 1


def test_indel_left_alignment_in_homopolymer_repeat() -> None:
    # Repeat of 6 A's at positions 5..10
    seq_a = "GCGTAAAAAACGTA"
    seq_b = "GCGTAAAAACGTA"  # 1 A deleted in repeat
    res = analyze_genomics(
        {"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b, "coding": "false"}
    )
    dels = [v for v in res["variants"] if v["type"] == "DELETION"]
    assert len(dels) == 1
    assert dels[0]["position_a"] == 5
    assert dels[0]["ref"] == "A"


def test_coding_annotations_and_noncoding_unknown() -> None:
    # Coding: ATG (M) | GCT (A) | TAT (Y) | GAA (E) | TAA (*)
    seq_a = "ATGGCTTATGAATAA"
    # Pos 6 T->C (GCT->GCC = synonymous A), Pos 7 T->G (TAT->GAT = nonsynonymous Y->D),
    # Pos 9 T->A (TAT->TAA = nonsense Y->*)
    seq_b_syn = "ATGGCCTATGAATAA"
    res_syn = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b_syn})
    assert res_syn["variants"][0]["annotation"] == "synonymous"

    seq_b_non = "ATGGCTGATGAATAA"
    res_non = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b_non})
    assert res_non["variants"][0]["annotation"] == "nonsynonymous"

    seq_b_stop = "ATGGCTTAAGAATAA"
    res_stop = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b_stop})
    assert res_stop["variants"][0]["annotation"] == "nonsense"

    # 1-base deletion -> frameshift
    res_fs = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": "ATGGCTTATGAATA"})
    assert any(v["annotation"] == "frameshift" for v in res_fs["variants"])

    # Non-coding -> unknown
    res_nc = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": "CCGGTTAA", "sequence_b": "CCGGTCAA"})
    assert res_nc["variants"][0]["annotation"] == "unknown"


def test_api_validation_and_warnings_via_testclient() -> None:
    # Bad characters -> 422
    bad = client.post(
        "/analyze",
        json={"species_a": "A", "species_b": "B", "sequence_a": "ATGX", "sequence_b": "ATGC"},
    )
    assert bad.status_code == 422
    assert bad.json()["error"]["code"] == "INVALID_INPUT"

    # Header-only -> 422
    hdr = client.post(
        "/analyze",
        json={"species_a": "A", "species_b": "B", "sequence_a": ">only_header\n", "sequence_b": "ATGC"},
    )
    assert hdr.status_code == 422

    # Multi-record + RNA U + CRLF + lowercase -> 200 with warnings & no demo flag
    ok = client.post(
        "/analyze",
        json={
            "species_a": "A",
            "species_b": "B",
            "sequence_a": ">rec1\r\naugc\r\n>rec2\r\nTTTT",
            "sequence_b": "atgc",
        },
    )
    assert ok.status_code == 200
    body = ok.json()
    assert body["status"] == "success"
    assert "demo" not in body["data"]
    assert any("multi-record" in w for w in body["data"]["warnings"])
    assert any("RNA 'U'" in w for w in body["data"]["warnings"])


@pytest.mark.performance
def test_performance_1kb_and_2kb() -> None:
    for bp in (1000, 2000):
        seq_a = _generate_nonrepetitive_dna(bp, seed=bp)
        seq_b = seq_a[:200] + "A" + seq_a[201:]
        t0 = time.perf_counter()
        res = analyze_genomics({"species_a": "A", "species_b": "B", "sequence_a": seq_a, "sequence_b": seq_b})
        elapsed = time.perf_counter() - t0
        assert res["method"] == "full"
        assert elapsed < 10.0
