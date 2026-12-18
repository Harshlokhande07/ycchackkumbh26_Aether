"""FastAPI wrapper for the Ecological Rewilding engine (port 8004)."""

import sys
import time
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, success_envelope

from rewilding import run_stub_rewilding

MODULE_NAME = "rewilding"
app = FastAPI(title="Genetic Rescue OS - Rewilding Engine", version="0.1.0")


class RewildingRequest(BaseModel):
    warming_celsius: float = Field(default=2.5, ge=-5.0, le=10.0)
    region: str | None = None


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/simulate")
def simulate(req: RewildingRequest) -> dict:
    """Run ecological rewilding simulation (Phase 1 stub)."""
    start_ns = time.perf_counter_ns()
    data = run_stub_rewilding(req.warming_celsius, req.region)
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
