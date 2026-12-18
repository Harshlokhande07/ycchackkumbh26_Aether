"""Deterministic seeded synthetic habitat grid generator (not real geography)."""

import random
from typing import Any

from habitat_model import classify_suitability, score_factors
from models import TemperatureTolerance


def generate_synthetic_grid(
    rows: int,
    cols: int,
    seed: int,
    base_env: dict[str, float],
    warming_celsius: float,
    tol: TemperatureTolerance,
    norm_weights: dict[str, float],
) -> dict[str, Any]:
    """Generate a reproducible rows x cols synthetic habitat grid for current vs warming."""
    rng = random.Random(seed)
    cells: list[dict[str, Any]] = []
    current_matrix: list[list[float]] = []
    future_matrix: list[list[float]] = []

    suitable_current = 0
    suitable_future = 0
    gained = 0
    lost = 0
    unchanged_cat = 0
    total_area_current = 0.0
    total_area_future = 0.0
    unsuitable_area_future = 0.0

    dummy_prov = {k: "synthetic" for k in base_env}

    for r in range(rows):
        row_cur: list[float] = []
        row_fut: list[float] = []
        lat_frac = (r / max(1, rows - 1)) - 0.5  # -0.5..+0.5 gradient

        for c in range(cols):
            lon_frac = (c / max(1, cols - 1)) - 0.5

            cell_env = {
                "temperature_c": base_env["temperature_c"] - 4.0 * lat_frac + rng.uniform(-1.0, 1.0),
                "precipitation_mm": max(
                    0.0, base_env["precipitation_mm"] + 150.0 * lon_frac + rng.uniform(-40.0, 40.0)
                ),
                "vegetation_index": min(
                    1.0, max(0.0, base_env["vegetation_index"] + 0.15 * lon_frac + rng.uniform(-0.06, 0.06))
                ),
                "water_availability": min(
                    1.0, max(0.0, base_env["water_availability"] + 0.12 * lon_frac + rng.uniform(-0.06, 0.06))
                ),
                "habitat_area_km2": max(
                    10.0, base_env["habitat_area_km2"] * (1.0 + rng.uniform(-0.25, 0.25))
                ),
                "fragmentation": min(
                    1.0, max(0.0, base_env["fragmentation"] + 0.12 * lat_frac + rng.uniform(-0.06, 0.06))
                ),
                "human_disturbance": min(
                    1.0, max(0.0, base_env["human_disturbance"] + 0.12 * lat_frac + rng.uniform(-0.06, 0.06))
                ),
            }

            cur_res = score_factors(cell_env, dummy_prov, tol, norm_weights)
            fut_env = dict(cell_env)
            fut_env["temperature_c"] = cell_env["temperature_c"] + warming_celsius
            fut_res = score_factors(fut_env, dummy_prov, tol, norm_weights)

            cur_score = float(cur_res["overall"])
            fut_score = float(fut_res["overall"])
            cur_cat = classify_suitability(cur_score)
            fut_cat = classify_suitability(fut_score)

            is_suit_cur = cur_score >= 40.0
            is_suit_fut = fut_score >= 40.0
            if is_suit_cur:
                suitable_current += 1
                total_area_current += cell_env["habitat_area_km2"]
            if is_suit_fut:
                suitable_future += 1
                total_area_future += cell_env["habitat_area_km2"]
            else:
                unsuitable_area_future += cell_env["habitat_area_km2"]

            if not is_suit_cur and is_suit_fut:
                gained += 1
            elif is_suit_cur and not is_suit_fut:
                lost += 1
            else:
                unchanged_cat += 1

            row_cur.append(cur_score)
            row_fut.append(fut_score)
            cells.append(
                {
                    "habitat_id": f"cell_{r}_{c}",
                    "row": r,
                    "col": c,
                    "temperature_c": round(cell_env["temperature_c"], 2),
                    "future_temperature_c": round(fut_env["temperature_c"], 2),
                    "precipitation_mm": round(cell_env["precipitation_mm"], 1),
                    "vegetation_index": round(cell_env["vegetation_index"], 3),
                    "water_availability": round(cell_env["water_availability"], 3),
                    "habitat_area_km2": round(cell_env["habitat_area_km2"], 1),
                    "fragmentation": round(cell_env["fragmentation"], 3),
                    "human_disturbance": round(cell_env["human_disturbance"], 3),
                    "current_score": cur_score,
                    "current_category": cur_cat,
                    "future_score": fut_score,
                    "future_category": fut_cat,
                    "delta": round(fut_score - cur_score, 2),
                }
            )

        current_matrix.append(row_cur)
        future_matrix.append(row_fut)

    total_cells = rows * cols
    return {
        "grid": {
            "rows": rows,
            "cols": cols,
            "seed": seed,
            "provenance": "synthetic",
            "current": current_matrix,
            "future": future_matrix,
            "cells": cells,
        },
        "area_summary": {
            "suitable_current_cells": suitable_current,
            "suitable_future_cells": suitable_future,
            "unsuitable_current_cells": total_cells - suitable_current,
            "unsuitable_future_cells": total_cells - suitable_future,
            "suitable_area_km2": round(total_area_future, 1),
            "unsuitable_area_km2": round(unsuitable_area_future, 1),
            "suitable_current_area_km2": round(total_area_current, 1),
            "units": "cells (Moderate+ >= 40) and synthetic km2",
        },
        "regional_change": {
            "cells_gained": gained,
            "cells_lost": lost,
            "cells_unchanged_suitability_band": unchanged_cat,
            "mean_shift": round(
                sum(c["delta"] for c in cells) / max(1, len(cells)), 2
            ),
        },
    }
