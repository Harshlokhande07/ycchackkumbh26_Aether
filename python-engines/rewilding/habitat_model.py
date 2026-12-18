"""Transparent weighted factor-scoring model for habitat suitability (0-100)."""

from typing import Any

from models import TemperatureTolerance

ILLUSTRATIVE_DEFAULTS: dict[str, tuple[float, str]] = {
    "temperature_c": (11.5, "C"),
    "precipitation_mm": (650.0, "mm/yr"),
    "vegetation_index": (0.65, "index 0-1"),
    "water_availability": (0.60, "index 0-1"),
    "habitat_area_km2": (400.0, "km2"),
    "fragmentation": (0.30, "index 0-1 (lower better)"),
    "human_disturbance": (0.25, "index 0-1 (lower better)"),
}

CATEGORY_BOUNDS = {
    "low": "0-39",
    "moderate": "40-69",
    "high": "70-100",
}


def classify_suitability(score: float) -> str:
    """Classify a 0-100 suitability score into Low, Moderate, or High."""
    if score >= 70.0:
        return "High"
    if score >= 40.0:
        return "Moderate"
    return "Low"


def score_temperature(temp_c: float, tol: TemperatureTolerance) -> float:
    """Trapezoidal 0-100 suitability score around illustrative temperature tolerances."""
    if tol.opt_low_c <= temp_c <= tol.opt_high_c:
        return 100.0
    if temp_c <= tol.abs_min_c or temp_c >= tol.abs_max_c:
        return 0.0
    if temp_c < tol.opt_low_c:
        return 100.0 * (temp_c - tol.abs_min_c) / (tol.opt_low_c - tol.abs_min_c)
    return 100.0 * (tol.abs_max_c - temp_c) / (tol.abs_max_c - tol.opt_high_c)


def score_factors(
    env: dict[str, float],
    provenance_map: dict[str, str],
    tol: TemperatureTolerance,
    norm_weights: dict[str, float],
) -> dict[str, Any]:
    """Compute per-factor normalized scores (0-100), weighted contributions, and overall score."""
    raw_scores = {
        "temperature": (
            score_temperature(env["temperature_c"], tol),
            env["temperature_c"],
            "C",
            "Optimal within tolerance band; declines linearly toward limits",
            provenance_map["temperature_c"],
        ),
        "precipitation": (
            100.0 * min(1.0, max(0.0, env["precipitation_mm"] / 800.0)),
            env["precipitation_mm"],
            "mm/yr",
            "Higher precipitation favorable up to 800 mm/yr saturation",
            provenance_map["precipitation_mm"],
        ),
        "vegetation": (
            100.0 * min(1.0, max(0.0, env["vegetation_index"])),
            env["vegetation_index"],
            "index 0-1",
            "Higher vegetation index favorable",
            provenance_map["vegetation_index"],
        ),
        "water": (
            100.0 * min(1.0, max(0.0, env["water_availability"])),
            env["water_availability"],
            "index 0-1",
            "Higher water availability favorable",
            provenance_map["water_availability"],
        ),
        "area": (
            100.0 * (env["habitat_area_km2"] / (env["habitat_area_km2"] + 250.0))
            if env["habitat_area_km2"] > 0.0
            else 0.0,
            env["habitat_area_km2"],
            "km2",
            "Larger continuous habitat area favorable (saturating curve, half-max 250 km2)",
            provenance_map["habitat_area_km2"],
        ),
        "fragmentation": (
            100.0 * (1.0 - min(1.0, max(0.0, env["fragmentation"]))),
            env["fragmentation"],
            "index 0-1",
            "Lower habitat fragmentation favorable (inverted)",
            provenance_map["fragmentation"],
        ),
        "disturbance": (
            100.0 * (1.0 - min(1.0, max(0.0, env["human_disturbance"]))),
            env["human_disturbance"],
            "index 0-1",
            "Lower human disturbance favorable (inverted)",
            provenance_map["human_disturbance"],
        ),
    }

    factors: list[dict[str, Any]] = []
    overall = 0.0
    for key, (score, raw_val, unit, direction, prov) in raw_scores.items():
        w = norm_weights[key]
        contrib = score * w
        overall += contrib
        factors.append(
            {
                "factor": key,
                "input_value": round(raw_val, 3),
                "unit": unit,
                "normalized_score": round(score, 2),
                "weight": round(w, 4),
                "weighted_contribution": round(contrib, 2),
                "directionality": direction,
                "provenance": prov,
            }
        )

    overall_clamped = round(min(100.0, max(0.0, overall)), 2)
    return {
        "overall": overall_clamped,
        "classification": classify_suitability(overall_clamped),
        "factors": factors,
    }


def generate_recommendations(future_factors: list[dict[str, Any]]) -> list[dict[str, str]]:
    """Generate preliminary, factor-traceable analysis prompts (not ecological advice)."""
    recs: list[dict[str, str]] = []
    for f in future_factors:
        score = float(f["normalized_score"])
        name = str(f["factor"])
        if score < 50.0:
            recs.append(
                {
                    "trigger_factor": name,
                    "trigger_score": f"{score:.1f}/100",
                    "prompt": (
                        f"Investigate {name} constraints (score {score:.1f}/100 < 50); "
                        "preliminary analysis prompt requiring field observation."
                    ),
                }
            )
    if not recs:
        recs.append(
            {
                "trigger_factor": "all",
                "trigger_score": ">= 50/100",
                "prompt": (
                    "All modeled factors scored >= 50/100 under synthetic/assumed inputs; "
                    "field validation is still required before any conservation action."
                ),
            }
        )
    return recs
