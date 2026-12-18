import json

from engines.crispr import analyze_crispr


GUIDE_A = "GATTACAGTCATGCTACGTA"
GUIDE_B = "TCGATGACTTAGACGTACAT"
TARGET_A = GUIDE_A + "AGG"


def test_synthetic_sequence_with_multiple_forward_ngg_sites():
    sequence = GUIDE_A + "AGG" + GUIDE_B + "TGG"
    result = analyze_crispr(sequence)

    assert result["pam_sites_found"] == 2
    assert [
        (
            guide["guide_sequence"],
            guide["pam"],
            guide["strand"],
            guide["protospacer_position"]["start_0based"],
            guide["protospacer_position"]["end_0based"],
            guide["pam_position"]["start_0based"],
            guide["pam_position"]["end_0based"],
        )
        for guide in result["guides"]
    ] == [
        (GUIDE_A, "AGG", "+", 0, 20, 20, 23),
        (GUIDE_B, "TGG", "+", 23, 43, 43, 46),
    ]


def test_synthetic_reverse_strand_site_has_correct_sequence_and_mapping():
    # Reverse-complement of this input is GUIDE_A followed by AGG.
    sequence = "CCTTACGTAGCATGACTGTAATC"
    expected_guide = "GATTACAGTCATGCTACGTA"
    result = analyze_crispr(sequence)

    assert result["pam_sites_found"] == 1
    guide = result["guides"][0]
    assert guide["guide_sequence"] == expected_guide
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


def test_synthetic_multiple_fasta_records_are_searched_without_sequence_hardcoding():
    sequence = GUIDE_A + "AGG" + GUIDE_B + "TGG"
    reference = (
        f">target\n{sequence}\n"
        f">additional_copy\n{sequence}\n"
        ">unrelated\nACATACATACATACATACAT\n"
    )
    result = analyze_crispr(
        sequence,
        reference_sequence=reference,
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "target",
            "target_start_0based": 0,
        },
    )

    assert result["off_target_summary"]["reference_records_examined"] == 3
    exact_plus_hits = {
        (
            guide["guide_sequence"],
            match["reference_sequence_id"],
            match["reference_start_0based"],
            match["pam_sequence"],
        )
        for guide in result["guides"]
        for match in guide["off_target_matches"]
        if match["strand"] == "+"
        and match["total_mismatch_count"] == 0
    }
    assert exact_plus_hits == {
        (GUIDE_A, "additional_copy", 0, "AGG"),
        (GUIDE_B, "additional_copy", 23, "TGG"),
    }


def test_exact_additional_locations_are_not_confused_with_intended_record():
    reference = (
        f">intended\n{TARGET_A}\n"
        f">copy_one\n{TARGET_A}\n"
        f">copy_two\n{TARGET_A}\n"
    )
    result = analyze_crispr(
        TARGET_A,
        reference_sequence=reference,
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "intended",
            "target_start_0based": 0,
        },
    )
    plus_hits = [
        match for match in result["guides"][0]["off_target_matches"]
        if match["strand"] == "+" and match["total_mismatch_count"] == 0
    ]

    assert [
        (match["reference_sequence_id"], match["reference_start_0based"])
        for match in plus_hits
    ] == [("copy_one", 0), ("copy_two", 0)]


def test_one_mismatch_uses_manually_calculated_coordinates():
    mutant_guide = GUIDE_A[:9] + "A" + GUIDE_A[10:]
    reference = f">target\n{TARGET_A}\n>one_change\n{mutant_guide}AGG\n"
    result = analyze_crispr(
        TARGET_A,
        reference_sequence=reference,
        config={"mismatch_threshold": 1},
    )
    match = next(
        item for item in result["guides"][0]["off_target_matches"]
        if item["reference_sequence_id"] == "one_change"
        and item["strand"] == "+"
    )

    # The changed guide base is position 10; the added record has no offset.
    assert match["total_mismatch_count"] == 1
    assert match["mismatch_coordinates"] == [
        {
            "guide_position_1based": 10,
            "reference_position_0based": 9,
            "reference_position_1based": 10,
            "guide_base": "C",
            "reference_base": "A",
            "reference_genomic_base": "A",
        }
    ]


def test_two_mismatches_keep_record_offset_and_distribution():
    mutant_guide = GUIDE_A[:3] + "C" + GUIDE_A[4:16] + "A" + GUIDE_A[17:]
    reference = (
        f">target\n{TARGET_A}\n"
        f">two_changes\nTT{mutant_guide}AGGTT\n"
    )
    result = analyze_crispr(
        TARGET_A,
        reference_sequence=reference,
        config={"mismatch_threshold": 2},
    )
    match = next(
        item for item in result["guides"][0]["off_target_matches"]
        if item["reference_sequence_id"] == "two_changes"
        and item["strand"] == "+"
        and item["reference_start_0based"] == 2
    )

    # Guide positions 4 and 17 map to record coordinates 5 and 18.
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
    ] == [(4, 5, 6, "T", "C"), (17, 18, 19, "C", "A")]
    assert match["mismatch_distribution"] == "dispersed"


def test_boundary_match_reports_missing_pam_as_incompatible_and_does_not_cross_records():
    reference = (
        f">target\n{TARGET_A}\n"
        f">edge_without_pam\n{GUIDE_A}\n"
        f">split_left\n{GUIDE_A[:10]}\n"
        f">split_right\n{GUIDE_A[10:]}AGG\n"
    )
    result = analyze_crispr(
        TARGET_A,
        reference_sequence=reference,
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "target",
            "target_start_0based": 0,
        },
    )
    edge_hits = [
        match for match in result["guides"][0]["off_target_matches"]
        if match["reference_sequence_id"] == "edge_without_pam"
        and match["strand"] == "+"
    ]

    assert len(edge_hits) == 1
    assert edge_hits[0]["pam_sequence"] == ""
    assert edge_hits[0]["pam_compatibility"] == "incompatible"
    assert edge_hits[0]["pam_start_0based"] is None
    assert not any(
        match["reference_sequence_id"] in {"split_left", "split_right"}
        for match in result["guides"][0]["off_target_matches"]
    )


def test_no_pam_sequence_returns_success_with_no_guides():
    result = analyze_crispr("ACGT" * 5)

    assert result["status"] == "success"
    assert result["pam_sites_found"] == 0
    assert result["guides_generated"] == 0
    assert result["guides"] == []


def test_missing_reference_is_not_a_negative_scan_result():
    result = analyze_crispr(TARGET_A)

    assert result["off_target_summary"]["off_target_analysis"] == "not_performed"
    assert result["off_target_summary"]["reason"] == "Reference genome not supplied"
    assert result["guides"][0]["computational_priority"] == "Unassessed"
    assert "not a negative search result" in result["guides"][0]["risk_explanation"][0]


def test_invalid_sequence_is_rejected_by_public_entry_point():
    result = analyze_crispr(GUIDE_A + "AGX")

    assert result["status"] == "error"
    assert result["pam_sites_found"] == 0
    assert result["guides"] == []
    assert "invalid nucleotide" in result["off_target_summary"]["analysis_error"]


def test_independent_public_results_are_json_serializable_and_timed():
    with_reference = analyze_crispr(
        TARGET_A,
        reference_sequence=f">target\n{TARGET_A}\n>copy\n{TARGET_A}\n",
        config={
            "mismatch_threshold": 0,
            "target_reference_id": "target",
            "target_start_0based": 0,
        },
    )
    without_reference = analyze_crispr(TARGET_A)

    assert with_reference["off_target_summary"]["reference_positions_searched"] > 0
    assert with_reference["off_target_summary"]["off_target_search_runtime_ms"] >= 0
    assert with_reference["execution_time_ms"] >= 0
    assert without_reference["execution_time_ms"] >= 0
    json.dumps(with_reference)
    json.dumps(without_reference)
