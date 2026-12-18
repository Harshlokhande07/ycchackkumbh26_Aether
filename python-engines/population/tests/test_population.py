import time

from fastapi.testclient import TestClient

from app import app
from population import run_population_simulation

client = TestClient(app)


def test_default_12_founders_50_generations_length_and_speed() -> None:
    t0 = time.perf_counter()
    res = run_population_simulation({"founders": 12, "generations": 50, "replicates": 100, "seed": 42})
    elapsed = time.perf_counter() - t0

    assert elapsed < 30.0
    assert res["provenance"] == "simulated"
    assert "demo" not in res
    assert len(res["random_mating"]["generation_data"]) == 51
    assert len(res["genetic_rescue"]["generation_data"]) == 51


def test_same_seed_identical_and_different_seed_differs() -> None:
    r1 = run_population_simulation({"founders": 12, "generations": 20, "replicates": 15, "seed": 99})
    r2 = run_population_simulation({"founders": 12, "generations": 20, "replicates": 15, "seed": 99})
    r3 = run_population_simulation({"founders": 12, "generations": 20, "replicates": 15, "seed": 100})

    assert r1["random_mating"]["generation_data"] == r2["random_mating"]["generation_data"]
    assert r1["genetic_rescue"]["generation_data"] == r2["genetic_rescue"]["generation_data"]
    assert r1["random_mating"]["generation_data"] != r3["random_mating"]["generation_data"]


def test_metric_ranges_within_valid_bounds() -> None:
    res = run_population_simulation({"founders": 12, "generations": 30, "replicates": 25, "seed": 7})
    for scenario in ("random_mating", "genetic_rescue"):
        for row in res[scenario]["generation_data"]:
            assert 0.0 <= row["ho"] <= 1.0
            assert 0.0 <= row["he"] <= 1.0
            assert 0.0 <= row["f"] <= 1.0
            assert 0.0 <= row["n"] <= 100.0
        ep = res[scenario]["extinction_probability"]
        assert 0.0 <= ep["value"] <= 1.0
        assert 0.0 <= ep["ci_low"] <= ep["value"] <= ep["ci_high"] <= 1.0


def test_drift_small_founders_loses_more_heterozygosity_than_large_control() -> None:
    small = run_population_simulation({"founders": 4, "generations": 40, "replicates": 40, "seed": 11})
    large = run_population_simulation({"founders": 40, "generations": 40, "replicates": 40, "seed": 11})
    assert small["random_mating"]["final"]["ho"] < large["random_mating"]["final"]["ho"]


def test_rescue_helps_with_diverse_migrants_and_matches_baseline_when_zero_migrants() -> None:
    with_rescue = run_population_simulation(
        {
            "founders": 8,
            "generations": 40,
            "replicates": 40,
            "seed": 55,
            "rescue": {"generation": 10, "migrants": 6, "donor_diversity": 0.9},
        }
    )
    assert with_rescue["genetic_rescue"]["final"]["ho"] > with_rescue["random_mating"]["final"]["ho"]

    zero_migrants = run_population_simulation(
        {
            "founders": 8,
            "generations": 30,
            "replicates": 20,
            "seed": 55,
            "rescue": {"generation": 10, "migrants": 0, "donor_diversity": 0.9},
        }
    )
    assert (
        zero_migrants["genetic_rescue"]["generation_data"]
        == zero_migrants["random_mating"]["generation_data"]
    )


def test_api_validation_and_envelope_via_testclient() -> None:
    bad = client.post("/simulate", json={"founders": 1, "generations": 50})
    assert bad.status_code == 422

    ok = client.post(
        "/simulate",
        json={"founders": 12, "generations": 20, "replicates": 10, "seed": 42},
    )
    assert ok.status_code == 200
    body = ok.json()
    assert body["status"] == "success"
    assert body["module"] == "population"
    assert "demo" not in body["data"]
    assert body["data"]["provenance"] == "simulated"
