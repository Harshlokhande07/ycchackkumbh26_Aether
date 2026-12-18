"""FastAPI wrapper for the Ecological Rewilding engine (port 8004)."""

import sys
import time
from pathlib import Path
from typing import Any

from fastapi import FastAPI

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, success_envelope

from models import RewildingRequest
from rewilding import analyze_habitat_suitability

MODULE_NAME = "rewilding"
app = FastAPI(title="Genetic Rescue OS - Rewilding Engine", version="0.2.0")


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/simulate")
def simulate(req: RewildingRequest) -> dict[str, Any]:
    """Run ecological rewilding suitability analysis and return the standard envelope."""
    start_ns = time.perf_counter_ns()
    data = analyze_habitat_suitability(req.model_dump())
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
