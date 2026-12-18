"""FastAPI wrapper for the Population Genetic Rescue engine (port 8003)."""

import sys
import time
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, success_envelope

from population import run_stub_population

MODULE_NAME = "population"
app = FastAPI(title="Genetic Rescue OS - Population Engine", version="0.1.0")


class PopulationRequest(BaseModel):
    founders: int = Field(default=12, ge=2, le=1000)
    generations: int = Field(default=50, ge=1, le=500)
    replicates: int = Field(default=100, ge=1, le=1000)
    seed: int = Field(default=42)


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/simulate")
def simulate(req: PopulationRequest) -> dict:
    """Run population genetic rescue simulation (Phase 1 stub)."""
    start_ns = time.perf_counter_ns()
    data = run_stub_population(req.founders, req.generations, req.seed)
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
