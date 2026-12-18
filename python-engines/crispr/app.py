"""FastAPI wrapper for the CRISPR Safety Designer engine (port 8002)."""

import sys
import time
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, success_envelope

from crispr import run_stub_crispr

MODULE_NAME = "crispr"
app = FastAPI(title="Genetic Rescue OS - CRISPR Engine", version="0.1.0")


class CrisprRequest(BaseModel):
    sequence: str = Field(..., min_length=1)
    reference: str | None = None
    pam: str = Field(default="NGG", min_length=1)
    guide_length: int = Field(default=20, ge=15, le=30)


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/analyze")
def analyze(req: CrisprRequest) -> dict:
    """Run CRISPR safety analysis (Phase 1 stub)."""
    start_ns = time.perf_counter_ns()
    data = run_stub_crispr(req.pam, req.guide_length)
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
