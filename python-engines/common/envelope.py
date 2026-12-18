"""Shared response envelope helpers for GENETIC RESCUE OS Python engines."""

import time
from typing import Any


def success_envelope(module: str, data: Any, execution_time_ms: int) -> dict[str, Any]:
    """Return the standard success response envelope."""
    return {
        "status": "success",
        "module": module,
        "execution_time_ms": execution_time_ms,
        "data": data,
    }


def error_envelope(
    module: str, code: str, message: str, details: list[Any] | None = None
) -> dict[str, Any]:
    """Return the standard error response envelope."""
    return {
        "status": "error",
        "module": module,
        "error": {
            "code": code,
            "message": message,
            "details": details if details is not None else [],
        },
    }


def elapsed_ms(start_ns: int) -> int:
    """Compute elapsed milliseconds from a perf_counter_ns start timestamp."""
    return max(0, int((time.perf_counter_ns() - start_ns) / 1_000_000))
