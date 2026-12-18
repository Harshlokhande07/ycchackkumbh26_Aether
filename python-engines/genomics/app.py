"""FastAPI wrapper for the Comparative Genomics engine (port 8001)."""

import sys
import time
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, success_envelope

from genomics import run_stub_analysis

MODULE_NAME = "genomics"
app = FastAPI(title="Genetic Rescue OS - Genomics Engine", version="0.1.0")


class GenomicsRequest(BaseModel):
    sequence_a: str = Field(..., min_length=1)
    sequence_b: str = Field(..., min_length=1)
    species_a: str = Field(..., min_length=1)
    species_b: str = Field(..., min_length=1)


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/analyze")
def analyze(req: GenomicsRequest) -> dict:
    """Run comparative genomics analysis (Phase 1 stub)."""
    start_ns = time.perf_counter_ns()
    data = run_stub_analysis(req.species_a, req.species_b)
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
