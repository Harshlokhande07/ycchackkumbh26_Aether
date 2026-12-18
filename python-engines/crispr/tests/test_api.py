from pathlib import Path

from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


def test_analyze_with_reference_fasta() -> None:
    ref_path = Path(__file__).resolve().parent.parent / "examples" / "reference.fasta"
    ref_text = ref_path.read_text(encoding="ascii")

    res = client.post(
        "/analyze",
        json={
            "sequence": "ATGCATGCATGCATGCATGCAGG",
            "reference_sequence": ref_text,
            "pam": "NGG",
            "guide_length": 20,
            "mismatch_threshold": 4,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "success"
    assert body["module"] == "crispr"
    data = body["data"]
    assert data["demo"] is False
    assert data["pam_sites_found"] == 1
    assert data["guides_generated"] == 1
    assert data["guides"][0]["on_target_score"] is None
    assert data["off_target_summary"]["off_target_analysis"] == "performed"


def test_analyze_without_reference_marks_not_performed() -> None:
    res = client.post(
        "/analyze",
        json={"sequence": "ATGCATGCATGCATGCATGCAGG"},
    )
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["off_target_summary"]["off_target_analysis"] == "not_performed"
    assert data["guides"][0]["computational_priority"] == "Unassessed"


def test_analyze_invalid_dna_returns_400() -> None:
    res = client.post(
        "/analyze",
        json={"sequence": "ATGCATGCATGCATGCATGCNGG"},
    )
    assert res.status_code == 400
    body = res.json()
    assert body["status"] == "error"
    assert body["error"]["code"] == "INVALID_INPUT"
