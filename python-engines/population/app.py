"""FastAPI wrapper for the Population Genetic Rescue engine (port 8003)."""

import sys
import time
from pathlib import Path
from typing import Any

from fastapi import FastAPI

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, success_envelope

from models import PopulationRequest
from population import run_population_simulation

MODULE_NAME = "population"
app = FastAPI(title="Genetic Rescue OS - Population Engine", version="0.2.0")


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/simulate")
def simulate(req: PopulationRequest) -> dict[str, Any]:
    """Run population genetic rescue simulation and return the standard envelope."""
    start_ns = time.perf_counter_ns()
    data = run_population_simulation(req.model_dump())
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
