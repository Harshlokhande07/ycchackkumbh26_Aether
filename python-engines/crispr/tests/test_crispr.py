import inspect
import json

import pytest

from engines.crispr import analyze_crispr as public_analyze_crispr
from engines.crispr.crispr import (
    _normalize_dna,
    _parse_fasta,
    analyze_crispr,
)


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("ATGC", "ATGC"),
        ("atgc", "ATGC"),
        (" aT\n gC\t", "ATGC"),
    ],
)
def test_dna_validation_normalizes_valid_input(raw, expected):
    normalized, error = _normalize_dna(raw, "sequence")
    assert normalized == expected
    assert error is None


@pytest.mark.parametrize("raw", ["", " \t\n", "ATGN", "ATGU", "ATG-"])
def test_dna_validation_rejects_empty_or_invalid_input(raw):
    normalized, error = _normalize_dna(raw, "sequence")
    assert normalized is None
    assert error


def test_dna_validation_rejects_non_string_input():
    normalized, error = _normalize_dna(None, "sequence")
    assert normalized is None
    assert error == "sequence must be a string"


def test_plain_reference_parsing_normalizes_sequence():
    records, error = _parse_fasta(" ac\n gt ")
    assert records == [("reference_1", "ACGT")]
    assert error is None


def test_fasta_parsing_preserves_ids_and_record_local_coordinates():
    fasta = ">chrA description text\n ac gt\n>chrB another description\n t\tgca\n"
    records, error = _parse_fasta(fasta)

    assert records == [("chrA", "ACGT"), ("chrB", "TGCA")]
    assert error is None
    assert [(identifier, len(sequence)) for identifier, sequence in records] == [
        ("chrA", 4),
        ("chrB", 4),
    ]


@pytest.mark.parametrize(
    ("fasta", "expected_error"),
    [
        (">empty\n", "FASTA record empty must not be empty"),
        ("> \nACGT", "FASTA header must include a sequence identifier"),
        ("ACGT\n>record\nTGCA", "FASTA sequence data appears before the first header"),
        (">record\nATGN", "FASTA record record contains invalid nucleotide characters: N"),
    ],
)
def test_fasta_parsing_rejects_empty_or_malformed_records(fasta, expected_error):
    records, error = _parse_fasta(fasta)
    assert records == []
    assert error == expected_error


def test_fasta_parsing_rejects_non_string_input():
    records, error = _parse_fasta(None)
    assert records == []
    assert error == "reference_sequence must be a string"


def test_valid_lowercase_and_whitespace():
    result = analyze_crispr(" a t g c " * 5)
    assert result["status"] == "success"
    assert len(result["guides"]) >= 0


@pytest.mark.parametrize("sequence", ["", "   ", "ATGX", None])
def test_invalid_or_empty_dna(sequence):
    result = analyze_crispr(sequence)
    assert result["status"] == "error"
    assert "analysis_error" in result["off_target_summary"]


def test_forward_pam_detection():
    # Manually calculated: bases [0, 20) are the guide; [20, 23) are AGG.
    result = analyze_crispr("ATGCATGCATGCATGCATGCAGG")
    assert result["pam_sites_found"] == 1
    guide = result["guides"][0]
    assert guide["guide_sequence"] == "ATGCATGCATGCATGCATGC"
    assert guide["pam"] == "AGG"
    assert guide["strand"] == "+"
    assert guide["position"] == {
        "start_0based": 0,
        "end_0based": 20,
        "start_1based": 1,
        "end_1based": 20,
    }
    assert guide["protospacer_position"] == guide["position"]
    assert guide["pam_position"] == {
        "start_0based": 20,
        "end_0based": 23,
        "start_1based": 21,
        "end_1based": 23,
    }


def test_reverse_pam_detection():
    # Original bases [0, 3) are CCT (the reverse complement of AGG);
    # bases [3, 23) map to the 20-A reverse-strand protospacer.
    result = analyze_crispr("CCT" + "T" * 20)
    assert result["pam_sites_found"] == 1
    guide = result["guides"][0]
    assert guide["guide_sequence"] == "A" * 20
    assert guide["pam"] == "AGG"
    assert guide["strand"] == "-"
    assert guide["protospacer_position"] == {
        "start_0based": 3,
        "end_0based": 23,
        "start_1based": 4,
        "end_1based": 23,
    }
    assert guide["pam_position"] == {
        "start_0based": 0,
        "end_0based": 3,
        "start_1based": 1,
        "end_1based": 3,
    }


def test_overlapping_forward_pam_sites_are_both_detected():
    # NGG motifs occupy [20, 23) and [23, 26); their 20-base guides overlap.
    result = analyze_crispr("A" * 20 + "AGGAGG")
    assert result["pam_sites_found"] == 2
    assert [
        (guide["protospacer_position"]["start_0based"],
         guide["pam_position"]["start_0based"],
         guide["pam"])
        for guide in result["guides"]
    ] == [(0, 20, "AGG"), (3, 23, "AGG")]


def test_overlapping_reverse_pam_sites_are_mapped_to_original_coordinates():
    # Reverse complement is A*20 + AGGAGG, with PAMs at [20, 23) and [23, 26).
    result = analyze_crispr("CCTCCT" + "T" * 20)
    assert result["pam_sites_found"] == 2
    assert {
        (
            guide["protospacer_position"]["start_0based"],
            guide["protospacer_position"]["end_0based"],
            guide["pam_position"]["start_0based"],
            guide["pam_position"]["end_0based"],
            guide["pam"],
            guide["strand"],
        )
        for guide in result["guides"]
    } == {
        (6, 26, 3, 6, "AGG", "-"),
        (3, 23, 0, 3, "AGG", "-"),
    }


def test_candidate_guide_length_gc_and_unavailable_efficiency_score():
    result = analyze_crispr("ATGCATGCATGCATGCATGCAGG")
    guide = result["guides"][0]

    assert guide["guide_length"] == 20
    assert len(guide["guide_sequence"]) == 20
    assert guide["gc_percentage"] == 50.0
    assert guide["pam"] == "AGG"
    assert guide["pam_compatibility"] == "compatible"
    assert guide["candidate_status"] == "valid"
    assert guide["on_target_score"] is None
    assert guide["on_target_score_method"] == "Not implemented"


def test_reverse_candidate_guide_uses_reverse_strand_orientation():
    result = analyze_crispr("CCT" + "T" * 20)
    guide = result["guides"][0]

    assert guide["guide_sequence"] == "A" * 20
    assert guide["strand"] == "-"
    assert guide["pam"] == "AGG"


def test_candidate_quality_reports_homopolymer_and_low_complexity_region():
    result = analyze_crispr("A" * 20 + "AGG")
    quality = result["guides"][0]["sequence_quality"]

    assert quality["longest_homopolymer"] == 20
    assert quality["homopolymer_runs"] == [
        {
            "base": "A",
            "guide_start_0based": 0,
            "guide_end_0based": 20,
            "guide_start_1based": 1,
            "guide_end_1based": 20,
            "length": 20,
        }
    ]
    assert quality["low_complexity_regions"] == [
        {
            "guide_start_0based": 0,
            "guide_end_0based": 20,
            "guide_start_1based": 1,
            "guide_end_1based": 20,
            "sequence": "A" * 20,
        }
    ]


def test_periodic_low_complexity_region_is_reported_without_homopolymer():
    result = analyze_crispr("AT" * 10 + "AGG")
    quality = result["guides"][0]["sequence_quality"]

    assert quality["homopolymer_runs"] == []
    assert quality["low_complexity_regions"] == [
        {
            "guide_start_0based": 0,
            "guide_end_0based": 20,
            "guide_start_1based": 1,
            "guide_end_1based": 20,
            "sequence": "AT" * 10,
        }
    ]


def test_multiple_valid_pams_generate_multiple_guides():
    result = analyze_crispr("A" * 20 + "AGGAGG")

    assert result["guides_generated"] == 2
    assert [guide["guide_id"] for guide in result["guides"]] == [
        "guide_001",
        "guide_002",
    ]
    assert [guide["guide_sequence"] for guide in result["guides"]] == [
        "A" * 20,
        "A" * 18 + "GG",
    ]


def test_candidate_with_incompatible_pam_is_not_generated():
    result = analyze_crispr("A" * 20 + "AGA")

    assert result["status"] == "success"
    assert result["pam_sites_found"] == 0
    assert result["guides"] == []


def test_multiple_pams_and_no_pam():
    multiple = analyze_crispr("A" * 20 + "AGG" + "C" * 20 + "TGG")
    none = analyze_crispr("A" * 23)
    assert multiple["pam_sites_found"] >= 2
    assert none["pam_sites_found"] == 0


def test_gc_and_sequence_quality():
    guide = analyze_crispr("GCGCGCGCGCGCGCGCGCGCGGG")["guides"][0]
    assert guide["gc_percentage"] == 100.0
    assert guide["sequence_quality"]["gc_content_percentage"] == 100.0


def test_exact_intended_target_is_excluded():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    result = analyze_crispr(sequence, reference_sequence=sequence)
    guide = result["guides"][0]
    exact_intended = [
        match for match in guide["off_target_matches"]
        if match["total_mismatch_count"] == 0
        and match["reference_start_0based"] == 0
        and match["reference_end_0based"] == 20
    ]
    assert exact_intended == []


def test_one_mismatch_exact_coordinates():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    one_mismatch = "ATGCATGCATGCATCCATGCAGG"
    reference = f">intended\n{sequence}\n>one_mismatch\n{one_mismatch}\n"
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={"mismatch_threshold": 1},
    )
    guide = result["guides"][0]
    matches = [
        match for match in guide["off_target_matches"]
        if match["reference_sequence_id"] == "one_mismatch"
        and match["strand"] == "+"
    ]
    assert len(matches) == 1
    match = matches[0]
    assert match["total_mismatch_count"] == 1
    assert match["reference_start_0based"] == 0
    assert match["reference_end_0based"] == 20
    assert match["reference_start_1based"] == 1
    assert match["reference_end_1based"] == 20
    assert match["pam_start_0based"] == 20
    assert match["pam_end_0based"] == 23
    assert match["pam_start_1based"] == 21
    assert match["pam_end_1based"] == 23
    mismatch = match["mismatch_coordinates"][0]
    assert mismatch == {
        "guide_position_1based": 15,
        "reference_position_0based": 14,
        "reference_position_1based": 15,
        "guide_base": "G",
        "reference_base": "C",
        "reference_genomic_base": "C",
    }
    assert guide["computational_priority"] == "High computational concern"
    assert any("PAM-compatible" in item for item in guide["risk_explanation"])
    assert match["mismatch_distribution"] == "single"


def test_multiple_mismatch_count_and_positions():
    sequence = "A" * 20 + "AGG"
    two_mismatches = "A" * 18 + "CG" + "AGG"
    reference = f">intended\n{sequence}\n>two_mismatches\n{two_mismatches}\n"
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={"mismatch_threshold": 2},
    )
    match = next(
        match for match in result["guides"][0]["off_target_matches"]
        if match["reference_sequence_id"] == "two_mismatches"
        and match["strand"] == "+"
    )

    assert match["total_mismatch_count"] == 2
    assert [
        (
            mismatch["guide_position_1based"],
            mismatch["reference_position_0based"],
            mismatch["reference_position_1based"],
            mismatch["guide_base"],
            mismatch["reference_base"],
        )
        for mismatch in match["mismatch_coordinates"]
    ] == [(19, 18, 19, "A", "C"), (20, 19, 20, "A", "G")]
    assert match["mismatch_distribution"] == "clustered"
    assert result["guides"][0]["computational_priority"] == "Caution"


def test_reverse_strand_mismatch_maps_to_original_reference_coordinates():
    sequence = "CCT" + "T" * 20
    reverse_target_with_mismatch = "CCTG" + "T" * 19
    reference = (
        f">intended\n{sequence}\n"
        f">reverse_mismatch\n{reverse_target_with_mismatch}\n"
    )
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={"mismatch_threshold": 1},
    )
    matches = [
        match for match in result["guides"][0]["off_target_matches"]
        if match["reference_sequence_id"] == "reverse_mismatch"
        and match["strand"] == "-"
        and match["pam_compatibility"] == "compatible"
    ]

    assert len(matches) == 1
    match = matches[0]
    assert match["reference_target_sequence"] == "A" * 19 + "C"
    assert match["pam_sequence"] == "AGG"
    assert match["pam_compatibility"] == "compatible"
    assert match["reference_start_0based"] == 3
    assert match["reference_end_0based"] == 23
    assert match["mismatch_coordinates"] == [
        {
            "guide_position_1based": 20,
            "reference_position_0based": 3,
            "reference_position_1based": 4,
            "guide_base": "A",
            "reference_base": "C",
            "reference_genomic_base": "G",
        }
    ]
    assert not any(
        match["reference_sequence_id"] == "intended"
        and match["reference_start_0based"] == 3
        and match["reference_end_0based"] == 23
        and match["strand"] == "-"
        for match in result["guides"][0]["off_target_matches"]
    )


def test_reverse_oriented_input_mapping_excludes_correct_reference_location():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    reverse_complement_sequence = "CCT" + "GCAT" * 5
    result = analyze_crispr(
        sequence,
        reference_sequence=f">minus_target\n{reverse_complement_sequence}\n",
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "minus_target",
            "target_start_0based": 0,
            "target_sequence_strand": "-",
        },
    )

    assert result["off_target_summary"]["excluded_intended_target_matches"] == 1
    assert not any(
        match["reference_sequence_id"] == "minus_target"
        and match["reference_start_0based"] == 3
        and match["reference_end_0based"] == 23
        and match["strand"] == "-"
        and match["total_mismatch_count"] == 0
        for match in result["guides"][0]["off_target_matches"]
    )


def test_mismatch_threshold_controls_reported_matches():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    one_mismatch = "ATGCATGCATGCATCCATGCAGG"
    reference = f">intended\n{sequence}\n>one_mismatch\n{one_mismatch}\n"

    strict = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={"mismatch_threshold": 0},
    )
    permissive = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={"mismatch_threshold": 1},
    )

    assert strict["guides"][0]["off_target_count"] == 0
    assert [
        match for match in strict["guides"][0]["off_target_matches"]
        if match["reference_sequence_id"] == "one_mismatch"
    ] == []
    assert len([
        match for match in permissive["guides"][0]["off_target_matches"]
        if match["reference_sequence_id"] == "one_mismatch"
    ]) == 1


def test_intended_exclusion_is_record_specific_and_not_deduplicated_across_records():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    reference = (
        f">intended\n{sequence}\n"
        f">additional_copy\n{sequence}\n"
    )
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "intended",
            "target_start_0based": 0,
        },
    )
    matches = [
        match for match in result["guides"][0]["off_target_matches"]
        if match["total_mismatch_count"] == 0
        and match["strand"] == "+"
    ]

    assert [match["reference_sequence_id"] for match in matches] == [
        "additional_copy"
    ]


def test_reference_search_reports_both_strands_positions_and_runtime():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    reference = f">intended\n{sequence}\n>other\n{sequence}\n"
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "intended",
            "target_start_0based": 0,
        },
    )
    summary = result["off_target_summary"]

    assert summary["reference_records_examined"] == 2
    assert summary["reference_positions_searched"] == 16
    assert summary["off_target_search_runtime_ms"] >= 0
    assert summary["potential_off_target_matches"] == sum(
        guide["off_target_count"] for guide in result["guides"]
    )


def test_reference_location_can_be_configured_for_intended_site_exclusion():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    one_mismatch = "ATGCATGCATGCATCCATGCAGG"
    reference = (
        f">chromosome\n{sequence[:5]}{one_mismatch}{sequence[5:]}\n"
    )
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={
            "mismatch_threshold": 1,
            "target_reference_id": "chromosome",
            "target_start_0based": 5,
        },
    )

    assert result["off_target_summary"]["intended_target_exclusion"] == "configured"
    assert all(
        not (
            match["reference_sequence_id"] == "chromosome"
            and match["reference_start_0based"] == 5
            and match["strand"] == "+"
        )
        for guide in result["guides"]
        for match in guide["off_target_matches"]
    )


def test_pam_incompatible_match():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    reference = "ATGCATGCATGCATCCATGCAAA"
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={"mismatch_threshold": 4},
    )
    matches = result["guides"][0]["off_target_matches"]
    incompatible = [match for match in matches
                    if match["pam_compatibility"] == "incompatible"]
    assert incompatible
    assert any(match["mismatch_distribution"] == "dispersed" for match in matches)
    assert result["guides"][0]["computational_priority"] == "Caution"
    assert result["guides"][0]["risk_evidence"]["pam_compatible_match_count"] == 0
    assert result["guides"][0]["risk_evidence"]["pam_incompatible_match_count"] > 0


def test_higher_computational_priority_requires_clean_search_and_quality():
    sequence = "ATGCATGCACTGATCGTAGCAGG"
    result = analyze_crispr(
        sequence,
        reference_sequence=sequence,
        config={"mismatch_threshold": 0},
    )
    guide = result["guides"][0]

    assert guide["computational_priority"] == "Higher computational priority"
    assert guide["risk_category"] == "LOWER COMPUTATIONAL CONCERN"
    assert guide["risk_evidence"]["additional_match_count"] == 0
    assert guide["risk_evidence"]["sequence_quality_flags"] == []
    assert "No additional matches" in guide["risk_explanation"][0]


def test_sequence_quality_flags_downgrade_to_caution():
    sequence = "AAAAATACGTCAGTACGTACAGG"
    result = analyze_crispr(
        sequence,
        reference_sequence=sequence,
        config={"mismatch_threshold": 0},
    )
    guide = result["guides"][0]

    assert guide["risk_evidence"]["additional_match_count"] == 0
    assert guide["risk_evidence"]["sequence_quality_flags"]
    assert guide["computational_priority"] == "Caution"
    assert any("Sequence-quality flags" in item for item in guide["risk_explanation"])


def test_priority_ranking_uses_categories_and_preserves_ties():
    first_guide = "ATGCATGCACTGATCGTAGC"
    second_guide = "TACGATCAGTACGATCTAGC"
    target = first_guide + "AGG" + second_guide + "AGG"
    reference = f">intended\n{target}\n>copy\n{first_guide}AGG\n"
    result = analyze_crispr(
        target,
        reference_sequence=reference,
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "intended",
            "target_start_0based": 0,
        },
    )

    assert [guide["computational_priority"] for guide in result["guides"]] == [
        "Higher computational priority",
        "High computational concern",
    ]
    assert [item["guide_id"] for item in result["off_target_summary"]["candidate_ranking"]] == [
        "guide_002",
        "guide_001",
    ]
    assert [item["rank"] for item in result["off_target_summary"]["candidate_ranking"]] == [
        1,
        2,
    ]
    assert "No numerical weights" in result["off_target_summary"]["candidate_ranking_method"]


def test_priority_ranking_preserves_discovery_order_for_ties():
    first_guide = "ATGCATGCACTGATCGTAGC"
    second_guide = "TACGATCAGTACGATCTAGC"
    target = first_guide + "AGG" + second_guide + "AGG"
    result = analyze_crispr(
        target,
        reference_sequence=f">intended\n{target}\n",
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "intended",
            "target_start_0based": 0,
        },
    )

    assert [guide["computational_priority"] for guide in result["guides"]] == [
        "Higher computational priority",
        "Higher computational priority",
    ]
    assert [item["guide_id"] for item in result["off_target_summary"]["candidate_ranking"]] == [
        "guide_001",
        "guide_002",
    ]


def test_reverse_strand_and_multiple_fasta_records():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    reference = (
        ">record_a\nTTTTTTTTTTTTTTTTTTTT\n"
        ">record_b\nATGCATGCATGCATGCATGCAGG\n"
    )
    result = analyze_crispr(sequence, reference_sequence=reference)
    assert result["off_target_summary"]["reference_records_examined"] == 2
    assert result["status"] == "success"
    json.dumps(result)


def test_missing_reference_is_distinguished():
    result = analyze_crispr("ATGCATGCATGCATGCATGCAGG")
    assert result["off_target_summary"]["off_target_analysis"] == "not_performed"
    assert "cannot be established" in result["off_target_summary"]["note"]
    assert result["guides"][0]["risk_category"] == "UNASSESSED"
    assert result["guides"][0]["computational_priority"] == "Unassessed"
    assert "not a negative search result" in result["guides"][0]["risk_explanation"][0]


def test_public_interface_without_reference_is_complete_and_serializable():
    result = public_analyze_crispr("ATGCATGCATGCATGCATGCAGG")

    assert list(inspect.signature(public_analyze_crispr).parameters) == [
        "sequence",
        "reference_sequence",
        "config",
    ]
    assert {
        "status",
        "module",
        "pam_sites_found",
        "guides_generated",
        "guides",
        "off_target_summary",
        "execution_time_ms",
    }.issubset(result)
    assert result["status"] == "success"
    assert result["module"] == "crispr"
    assert result["off_target_summary"]["off_target_analysis"] == "not_performed"
    assert result["guides"][0]["off_target_matches"] == []
    assert result["guides"][0]["risk_category"] == "UNASSESSED"
    assert result["execution_time_ms"] >= 0
    json.dumps(result)


def test_public_interface_with_reference_integrates_scan_and_risk_fields():
    sequence = "ATGCATGCATGCATGCATGCAGG"
    one_mismatch = "ATGCATGCATGCATCCATGCAGG"
    reference = f">intended\n{sequence}\n>alt\n{one_mismatch}\n"
    result = public_analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={"mismatch_threshold": 1},
    )
    guide = result["guides"][0]
    additional_match = next(
        match for match in guide["off_target_matches"]
        if match["reference_sequence_id"] == "alt"
        and match["strand"] == "+"
    )

    assert result["status"] == "success"
    assert result["pam_sites_found"] == result["guides_generated"] == 1
    assert guide["guide_sequence"] == "ATGCATGCATGCATGCATGC"
    assert additional_match["total_mismatch_count"] == 1
    assert additional_match["mismatch_coordinates"][0]["reference_position_0based"] == 14
    assert guide["computational_priority"] == "High computational concern"
    assert guide["risk_explanation"]
    assert result["off_target_summary"]["reference_records_examined"] == 2
    assert result["off_target_summary"]["reference_positions_searched"] > 0
    assert result["off_target_summary"]["off_target_search_runtime_ms"] >= 0
    assert result["execution_time_ms"] >= 0
    json.dumps(result)


def test_invalid_fasta():
    result = analyze_crispr("ATGCATGCATGCATGCATGCAGG",
                            reference_sequence=">bad\nATGX")
    assert result["off_target_summary"]["off_target_analysis"] == "not_performed"
