"""FastAPI wrapper for the Comparative Genomics engine (port 8001)."""

import sys
import time
from pathlib import Path
from typing import Any

from fastapi import FastAPI
from fastapi.responses import JSONResponse

sys.path.append(str(Path(__file__).resolve().parent.parent))
from common.envelope import elapsed_ms, error_envelope, success_envelope

from fasta import FastaValidationError
from genomics import analyze_genomics
from models import GenomicsRequest

MODULE_NAME = "genomics"
app = FastAPI(title="Genetic Rescue OS - Genomics Engine", version="0.2.0")


@app.get("/health")
def health() -> dict[str, str]:
    """Report engine liveness."""
    return {"status": "UP", "module": MODULE_NAME}


@app.post("/analyze")
def analyze(req: GenomicsRequest) -> Any:
    """Run comparative genomics analysis and return the standard envelope."""
    start_ns = time.perf_counter_ns()
    try:
        data = analyze_genomics(req.model_dump())
    except FastaValidationError as exc:
        return JSONResponse(
            status_code=422,
            content=error_envelope(
                MODULE_NAME,
                "INVALID_INPUT",
                exc.message,
                details=[{"field": exc.field, "message": exc.message}],
            ),
        )
    return success_envelope(MODULE_NAME, data, elapsed_ms(start_ns))
