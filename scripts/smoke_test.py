"""Cross-service end-to-end smoke test for GENETIC RESCUE OS via Java Gateway (:8080)."""

import json
import random
import sys
import urllib.error
import urllib.request
from typing import Any

GATEWAY_URL = "http://localhost:8080"


def _request(method: str, path: str, payload: dict[str, Any] | None = None, timeout: int = 45) -> dict[str, Any]:
    url = f"{GATEWAY_URL}{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if payload is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            raise AssertionError(f"{path} returned HTTP {resp.status}")
        return json.loads(resp.read().decode("utf-8"))


def _generate_unseen_ortholog_pair(seed: int = 2026) -> tuple[str, str]:
    rng = random.Random(seed)
    seq_a = "".join(rng.choice("ACGT") for _ in range(60))
    alt_map = {"A": "C", "C": "G", "G": "T", "T": "A"}
    b_chars = list(seq_a)
    b_chars[19] = alt_map[b_chars[19]]
    seq_b = "".join(b_chars)
    return seq_a, seq_b


def main() -> int:
    failures: list[str] = []

    # 1. Gateway + 4 Engines Health
    try:
        health = _request("GET", "/api/health")
        assert health["gateway"] == "UP", f"gateway={health.get('gateway')}"
        for eng in ("genomics", "crispr", "population", "rewilding"):
            assert health["engines"].get(eng) == "UP", f"{eng} is {health['engines'].get(eng)}"
        print("PASS  /api/health (gateway + 4 engines UP)")
    except Exception as exc:
        failures.append(f"health: {exc}")
        print(f"FAIL  /api/health: {exc}")

    # 2. Genomics (unseen generated ortholog pair)
    try:
        seq_a, seq_b = _generate_unseen_ortholog_pair()
        res = _request(
            "POST",
            "/api/genomics/analyze",
            {
                "species_a": "SmokeRef",
                "species_b": "SmokeQuery",
                "sequence_a": seq_a,
                "sequence_b": seq_b,
                "coding": "false",
            },
        )
        assert res["status"] == "success" and res["module"] == "genomics"
        data = res["data"]
        assert "demo" not in data or data["demo"] is False
        assert data["counts"]["snps"] >= 1
        print(f"PASS  /api/genomics/analyze ({res['execution_time_ms']} ms, snps={data['counts']['snps']})")
    except Exception as exc:
        failures.append(f"genomics: {exc}")
        print(f"FAIL  /api/genomics/analyze: {exc}")

    # 3. CRISPR (Yash's real engine)
    try:
        res = _request(
            "POST",
            "/api/crispr/analyze",
            {
                "sequence": "ATGCATGCATGCATGCATGCAGG",
                "reference_sequence": ">ref1\nATGCATGCATGCATGCATGCAGG\n",
                "pam": "NGG",
                "guide_length": 20,
                "mismatch_threshold": 4,
            },
        )
        assert res["status"] == "success" and res["module"] == "crispr"
        data = res["data"]
        assert data.get("demo") is False
        assert data["pam_sites_found"] == 1 and data["guides_generated"] == 1
        print(f"PASS  /api/crispr/analyze ({res['execution_time_ms']} ms, guides={data['guides_generated']})")
    except Exception as exc:
        failures.append(f"crispr: {exc}")
        print(f"FAIL  /api/crispr/analyze: {exc}")

    # 4. Population (12 founders, 50 generations, quick 10 replicates for smoke)
    try:
        res = _request(
            "POST",
            "/api/population/simulate",
            {
                "founders": 12,
                "generations": 50,
                "replicates": 10,
                "seed": 42,
                "loci": 50,
                "rescue": {"generation": 10, "migrants": 4, "donor_diversity": 0.6},
            },
        )
        assert res["status"] == "success" and res["module"] == "population"
        data = res["data"]
        assert "demo" not in data or data["demo"] is False
        assert len(data["random_mating"]["generation_data"]) == 51
        print(f"PASS  /api/population/simulate ({res['execution_time_ms']} ms, seed=42)")
    except Exception as exc:
        failures.append(f"population: {exc}")
        print(f"FAIL  /api/population/simulate: {exc}")

    # 5. Rewilding (+2.5C warming)
    try:
        res = _request(
            "POST",
            "/api/rewilding/simulate",
            {
                "species_name": "Sample species",
                "region": "Smoke Alpine Corridor",
                "warming_celsius": 2.5,
                "grid": {"rows": 6, "cols": 8, "seed": 42},
            },
        )
        assert res["status"] == "success" and res["module"] == "rewilding"
        data = res["data"]
        assert "demo" not in data or data["demo"] is False
        assert data["provenance"] == "synthetic"
        assert len(data["grid"]["current"]) == 6
        print(f"PASS  /api/rewilding/simulate ({res['execution_time_ms']} ms, current={data['current']['overall']})")
    except Exception as exc:
        failures.append(f"rewilding: {exc}")
        print(f"FAIL  /api/rewilding/simulate: {exc}")

    # 6. Benchmark aggregation
    try:
        res = _request("GET", "/api/benchmark")
        assert res["status"] == "success" and res["module"] == "benchmark"
        recorded = {m["module"] for m in res["data"]["modules"]}
        for eng in ("genomics", "crispr", "population", "rewilding"):
            assert eng in recorded, f"{eng} missing from benchmark"
        print(f"PASS  /api/benchmark (recorded={sorted(recorded)})")
    except Exception as exc:
        failures.append(f"benchmark: {exc}")
        print(f"FAIL  /api/benchmark: {exc}")

    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
