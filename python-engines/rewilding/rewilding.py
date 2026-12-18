"""Reference Ecological Rewilding engine (Harsh), transparent simplified model."""

import time
from typing import Any

from dataset import generate_synthetic_grid
from habitat_model import (
    CATEGORY_BOUNDS,
    ILLUSTRATIVE_DEFAULTS,
    generate_recommendations,
    score_factors,
)
from models import RewildingRequest


def analyze_habitat_suitability(config: dict[str, Any]) -> dict[str, Any]:
    """Run current vs +2.5C (configurable) habitat suitability and synthetic grid analysis."""
    start_ns = time.perf_counter_ns()
    req = RewildingRequest(**config)

    raw_baseline = req.baseline.model_dump()
    resolved_env: dict[str, float] = {}
    prov_map: dict[str, str] = {}

    for key, (default_val, _unit) in ILLUSTRATIVE_DEFAULTS.items():
        val = raw_baseline.get(key)
        if val is None:
            resolved_env[key] = default_val
            prov_map[key] = "assumed"
        else:
            resolved_env[key] = float(val)
            prov_map[key] = "user_input"

    norm_weights = req.weights.normalized()
    current_res = score_factors(resolved_env, prov_map, req.tolerances, norm_weights)

    future_env = dict(resolved_env)
    future_env["temperature_c"] = resolved_env["temperature_c"] + req.warming_celsius
    future_prov = dict(prov_map)
    future_prov["temperature_c"] = f"baseline + {req.warming_celsius}C"
    warming_res = score_factors(future_env, future_prov, req.tolerances, norm_weights)

    diff = round(float(warming_res["overall"]) - float(current_res["overall"]), 2)
    pct_change = (
        round(100.0 * diff / float(current_res["overall"]), 2)
        if float(current_res["overall"]) > 0.0
        else None
    )

    # Identify most affected factor (by absolute contribution change)
    most_affected = "temperature"
    max_delta = -1.0
    for cf, ff in zip(current_res["factors"], warming_res["factors"], strict=True):
        d = abs(float(ff["weighted_contribution"]) - float(cf["weighted_contribution"]))
        if d > max_delta:
            max_delta = d
            most_affected = str(cf["factor"])

    direction = "increased" if diff > 0 else ("decreased" if diff < 0 else "unchanged")

    grid_bundle = generate_synthetic_grid(
        rows=req.grid.rows,
        cols=req.grid.cols,
        seed=req.grid.seed,
        base_env=resolved_env,
        warming_celsius=req.warming_celsius,
        tol=req.tolerances,
        norm_weights=norm_weights,
    )

    recommendations = generate_recommendations(warming_res["factors"])
    engine_time_ms = round((time.perf_counter_ns() - start_ns) / 1_000_000.0, 3)

    return {
        "provenance": "synthetic",
        "provenance_label": "SYNTHETIC / SAMPLE DATA",
        "model_version": "1.0",
        "reference_implementation": "Reference implementation (Harsh), transparent simplified model.",
        "species_name": req.species_name,
        "region": req.region,
        "warming_celsius": req.warming_celsius,
        "scoring_method": "suitability = sum(normalized_weight_i * factor_score_i) on 0-100 scale",
        "classification_bounds": CATEGORY_BOUNDS,
        "weights": {k: round(v, 4) for k, v in norm_weights.items()},
        "current": current_res,
        "warming_2_5c": warming_res,
        "future": warming_res,
        "comparison": {
            "current_overall": current_res["overall"],
            "future_overall": warming_res["overall"],
            "difference": diff,
            "percent_change": pct_change,
            "direction": direction,
            "most_affected_factor": most_affected,
        },
        "grid": grid_bundle["grid"],
        "area_summary": grid_bundle["area_summary"],
        "suitable_area_km2": grid_bundle["area_summary"]["suitable_area_km2"],
        "unsuitable_area": grid_bundle["area_summary"]["unsuitable_area_km2"],
        "regional_change": grid_bundle["regional_change"],
        "recommendations": recommendations,
        "assumptions": [
            f"Temperature shifted by +{req.warming_celsius} C; precipitation, vegetation, water, area, fragmentation, and disturbance held constant.",
            "Missing baseline environmental values use illustrative defaults marked 'assumed'.",
            f"Illustrative temperature tolerance band: optimal [{req.tolerances.opt_low_c} C, {req.tolerances.opt_high_c} C], limits [{req.tolerances.abs_min_c} C, {req.tolerances.abs_max_c} C].",
            "Grid cells are generated deterministically from a synthetic spatial gradient and seed; they do not represent real geography.",
        ],
        "limitations": [
            "Simplified sensitivity analysis, not a validated climate forecast or species release decision.",
            "Excludes biotic interactions, dispersal barriers, and seasonal extremes.",
            "Reference implementation (Harsh), transparent simplified model.",
        ],
        "engine_time_ms": engine_time_ms,
    }
