"""FastAPI adapter for Yash's CRISPR Safety Designer engine (port 8002)."""

import sys
import time
from pathlib import Path
from typing import Any

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, error_envelope, success_envelope

from crispr import analyze_crispr

MODULE_NAME = "crispr"
DISCLAIMER = "Computational candidate ranking only — not experimental safety validation."
app = FastAPI(title="Genetic Rescue OS - CRISPR Engine", version="0.2.0")


class CrisprConfigModel(BaseModel):
    cas_system: str = "SpCas9"
    pam_pattern: str = "NGG"
    guide_length: int = Field(default=20, ge=15, le=30)
    mismatch_threshold: int = Field(default=4, ge=0, le=8)


class CrisprRequest(BaseModel):
    sequence: str = Field(..., min_length=1)
    reference_sequence: str | None = None
    reference: str | None = None
    pam: str = Field(default="NGG", min_length=1)
    guide_length: int = Field(default=20, ge=15, le=30)
    mismatch_threshold: int = Field(default=4, ge=0, le=8)
    config: CrisprConfigModel | None = None


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/analyze")
def analyze(req: CrisprRequest) -> Any:
    """Run Yash's SpCas9 CRISPR guide & off-target screening engine."""
    start_ns = time.perf_counter_ns()
    ref_seq = req.reference_sequence if req.reference_sequence is not None else req.reference
    cfg = {
        "cas_system": req.config.cas_system if req.config else "SpCas9",
        "pam_pattern": req.config.pam_pattern if req.config else req.pam,
        "guide_length": req.config.guide_length if req.config else req.guide_length,
        "mismatch_threshold": (
            req.config.mismatch_threshold if req.config else req.mismatch_threshold
        ),
    }

    result = analyze_crispr(req.sequence, reference_sequence=ref_seq, config=cfg)

    if result.get("status") != "success":
        summary = result.get("off_target_summary")
        message = (
            summary.get("analysis_error", "Invalid CRISPR input")
            if isinstance(summary, dict)
            else "Invalid CRISPR input"
        )
        return JSONResponse(
            status_code=400,
            content=error_envelope(MODULE_NAME, "INVALID_INPUT", str(message)),
        )

    data = dict(result)
    data["demo"] = False
    data["disclaimer"] = DISCLAIMER
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
