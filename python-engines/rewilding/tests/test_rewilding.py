from fastapi.testclient import TestClient

from app import app
from habitat_model import classify_suitability
from rewilding import analyze_habitat_suitability

client = TestClient(app)


def test_valid_request_returns_complete_synthetic_result() -> None:
    res = analyze_habitat_suitability({"warming_celsius": 2.5, "region": "Alpine"})
    assert res["provenance"] == "synthetic"
    assert "demo" not in res
    assert res["model_version"] == "1.0"
    assert len(res["assumptions"]) >= 1
    assert 0.0 <= res["current"]["overall"] <= 100.0
    assert 0.0 <= res["warming_2_5c"]["overall"] <= 100.0
    assert len(res["grid"]["current"]) == 8
    assert len(res["grid"]["current"][0]) == 10


def test_weighted_contributions_sum_to_overall_score() -> None:
    res = analyze_habitat_suitability({"warming_celsius": 2.5})
    for scenario in ("current", "warming_2_5c"):
        total = sum(f["weighted_contribution"] for f in res[scenario]["factors"])
        assert abs(total - res[scenario]["overall"]) < 0.15


def test_weight_normalization_and_negative_weight_rejected() -> None:
    res = analyze_habitat_suitability(
        {
            "weights": {
                "temperature": 2.0,
                "precipitation": 2.0,
                "vegetation": 0.0,
                "water": 0.0,
                "area": 0.0,
                "fragmentation": 0.0,
                "disturbance": 0.0,
            }
        }
    )
    assert abs(sum(res["weights"].values()) - 1.0) < 1e-4
    assert res["weights"]["temperature"] == 0.5

    bad = client.post("/simulate", json={"weights": {"temperature": -0.5}})
    assert bad.status_code == 422


def test_warming_zero_equals_current_and_direction_depends_on_baseline() -> None:
    zero = analyze_habitat_suitability({"warming_celsius": 0.0})
    assert zero["current"]["overall"] == zero["warming_2_5c"]["overall"]
    assert zero["grid"]["current"] == zero["grid"]["future"]

    # Baseline below optimal (2 C -> 4.5 C) increases temperature suitability
    cold = analyze_habitat_suitability({"warming_celsius": 2.5, "baseline": {"temperature_c": 2.0}})
    assert cold["comparison"]["difference"] > 0

    # Baseline at/above optimal (18 C -> 20.5 C) decreases temperature suitability
    warm = analyze_habitat_suitability({"warming_celsius": 2.5, "baseline": {"temperature_c": 18.0}})
    assert warm["comparison"]["difference"] < 0

    # Non-temperature factors remain unchanged
    for cf, ff in zip(warm["current"]["factors"], warm["warming_2_5c"]["factors"], strict=True):
        if cf["factor"] != "temperature":
            assert cf["input_value"] == ff["input_value"]
            assert cf["normalized_score"] == ff["normalized_score"]


def test_disturbance_direction_and_missing_values_assumed() -> None:
    low_dist = analyze_habitat_suitability({"baseline": {"human_disturbance": 0.1}})
    high_dist = analyze_habitat_suitability({"baseline": {"human_disturbance": 0.9}})
    assert low_dist["current"]["overall"] > high_dist["current"]["overall"]

    # Missing temperature_c should be flagged 'assumed'
    temp_factor = next(f for f in low_dist["current"]["factors"] if f["factor"] == "temperature")
    assert temp_factor["provenance"] == "assumed"


def test_grid_determinism_layout_and_seed_variation() -> None:
    r1 = analyze_habitat_suitability({"grid": {"rows": 5, "cols": 6, "seed": 101}})
    r2 = analyze_habitat_suitability({"grid": {"rows": 5, "cols": 6, "seed": 101}})
    r3 = analyze_habitat_suitability({"grid": {"rows": 5, "cols": 6, "seed": 202}})

    assert r1["grid"]["current"] == r2["grid"]["current"]
    assert r1["grid"]["future"] == r2["grid"]["future"]
    assert r1["grid"]["current"] != r3["grid"]["current"]
    assert len(r1["grid"]["cells"]) == 30


def test_boundary_classifications_and_api_422_validation() -> None:
    assert classify_suitability(0.0) == "Low"
    assert classify_suitability(39.9) == "Low"
    assert classify_suitability(40.0) == "Moderate"
    assert classify_suitability(69.9) == "Moderate"
    assert classify_suitability(70.0) == "High"
    assert classify_suitability(100.0) == "High"

    bad_grid = client.post("/simulate", json={"grid": {"rows": 100, "cols": 100}})
    assert bad_grid.status_code == 422

    bad_warm = client.post("/simulate", json={"warming_celsius": 25.0})
    assert bad_warm.status_code == 422

    ok = client.post("/simulate", json={"warming_celsius": 2.5, "region": "Alpine"})
    assert ok.status_code == 200
    body = ok.json()
    assert body["status"] == "success"
    assert body["module"] == "rewilding"
    assert body["data"]["provenance"] == "synthetic"
    assert "demo" not in body["data"]
