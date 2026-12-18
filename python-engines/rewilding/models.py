"""Pydantic request validation for the Ecological Rewilding engine."""

import math
from typing import Any

from pydantic import BaseModel, Field, field_validator, model_validator


def _check_finite(value: float | None, field_name: str) -> float | None:
    if value is not None and not math.isfinite(value):
        raise ValueError(f"{field_name} must be a finite number.")
    return value


class BaselineEnvironment(BaseModel):
    temperature_c: float | None = Field(default=None, ge=-40.0, le=55.0)
    precipitation_mm: float | None = Field(default=None, ge=0.0, le=10000.0)
    vegetation_index: float | None = Field(default=None, ge=0.0, le=1.0)
    water_availability: float | None = Field(default=None, ge=0.0, le=1.0)
    habitat_area_km2: float | None = Field(default=None, ge=0.0, le=100000.0)
    fragmentation: float | None = Field(default=None, ge=0.0, le=1.0)
    human_disturbance: float | None = Field(default=None, ge=0.0, le=1.0)

    @field_validator("*")
    @classmethod
    def validate_finite(cls, v: float | None, info: Any) -> float | None:
        return _check_finite(v, info.field_name)


class TemperatureTolerance(BaseModel):
    opt_low_c: float = Field(default=5.0, ge=-30.0, le=45.0)
    opt_high_c: float = Field(default=18.0, ge=-20.0, le=50.0)
    abs_min_c: float = Field(default=-10.0, ge=-50.0, le=40.0)
    abs_max_c: float = Field(default=32.0, ge=-10.0, le=60.0)

    @model_validator(mode="after")
    def check_ordering(self) -> "TemperatureTolerance":
        if not (self.abs_min_c < self.opt_low_c <= self.opt_high_c < self.abs_max_c):
            raise ValueError(
                "Temperature tolerances must satisfy abs_min_c < opt_low_c <= opt_high_c < abs_max_c."
            )
        return self


class FactorWeights(BaseModel):
    temperature: float = Field(default=0.25, ge=0.0)
    precipitation: float = Field(default=0.15, ge=0.0)
    vegetation: float = Field(default=0.15, ge=0.0)
    water: float = Field(default=0.15, ge=0.0)
    area: float = Field(default=0.10, ge=0.0)
    fragmentation: float = Field(default=0.10, ge=0.0)
    disturbance: float = Field(default=0.10, ge=0.0)

    @model_validator(mode="after")
    def check_positive_sum(self) -> "FactorWeights":
        vals = [
            self.temperature,
            self.precipitation,
            self.vegetation,
            self.water,
            self.area,
            self.fragmentation,
            self.disturbance,
        ]
        if any(not math.isfinite(v) for v in vals):
            raise ValueError("All factor weights must be finite.")
        if sum(vals) <= 0.0:
            raise ValueError("Sum of factor weights must be > 0.")
        return self

    def normalized(self) -> dict[str, float]:
        raw = {
            "temperature": self.temperature,
            "precipitation": self.precipitation,
            "vegetation": self.vegetation,
            "water": self.water,
            "area": self.area,
            "fragmentation": self.fragmentation,
            "disturbance": self.disturbance,
        }
        total = sum(raw.values())
        return {k: v / total for k, v in raw.items()}


class GridConfig(BaseModel):
    rows: int = Field(default=8, ge=2, le=30)
    cols: int = Field(default=10, ge=2, le=30)
    seed: int = Field(default=42)


class RewildingRequest(BaseModel):
    species_name: str = Field(default="Sample species", min_length=1, max_length=120)
    region: str | None = Field(default=None, max_length=120)
    warming_celsius: float = Field(default=2.5, ge=-5.0, le=10.0)
    baseline: BaselineEnvironment = Field(default_factory=BaselineEnvironment)
    tolerances: TemperatureTolerance = Field(default_factory=TemperatureTolerance)
    weights: FactorWeights = Field(default_factory=FactorWeights)
    grid: GridConfig = Field(default_factory=GridConfig)

    @field_validator("baseline", "tolerances", "weights", "grid", mode="before")
    @classmethod
    def coerce_none_to_default_dict(cls, v: Any) -> Any:
        return {} if v is None else v

    @field_validator("warming_celsius")
    @classmethod
    def check_warming_finite(cls, v: float) -> float:
        if not math.isfinite(v):
            raise ValueError("warming_celsius must be finite.")
        return v
