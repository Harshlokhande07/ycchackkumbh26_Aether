"""Pydantic request models for the Comparative Genomics engine."""

from typing import Literal

from pydantic import BaseModel, Field, model_validator


class GenomicsRequest(BaseModel):
    sequence_a: str = Field(..., min_length=1)
    sequence_b: str = Field(..., min_length=1)
    species_a: str = Field(..., min_length=1)
    species_b: str = Field(..., min_length=1)
    mode: Literal["global"] = "global"
    match: int = Field(default=2, ge=1, le=20)
    mismatch: int = Field(default=-1, ge=-20, le=0)
    gap_open: int = Field(default=-5, ge=-50, le=0)
    gap_extend: int = Field(default=-1, ge=-20, le=0)
    min_conserved_length: int = Field(default=10, ge=1, le=1000)
    coding: Literal["auto", "true", "false"] = "auto"
    genetic_code: int = Field(default=1, ge=1, le=1)
    max_alignment_columns_returned: int | None = Field(default=None, ge=60, le=100_000)

    @model_validator(mode="after")
    def check_gap_penalties(self) -> "GenomicsRequest":
        if self.gap_open == 0 and self.gap_extend == 0:
            raise ValueError("gap_open and gap_extend cannot both be 0.")
        return self
