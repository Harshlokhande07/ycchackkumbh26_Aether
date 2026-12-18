"""Pydantic request validation for the Population Genetics & Rescue engine."""

from typing import Literal

from pydantic import BaseModel, Field


class RescueConfig(BaseModel):
    generation: int = Field(default=10, ge=1, le=500)
    migrants: int = Field(default=4, ge=0, le=100)
    donor_diversity: float = Field(default=0.5, ge=0.0, le=1.0)
    migrants_reproduce: bool = True


class PopulationRequest(BaseModel):
    founders: int = Field(default=12, ge=2, le=1000)
    generations: int = Field(default=50, ge=1, le=500)
    replicates: int = Field(default=100, ge=1, le=1000)
    seed: int = Field(default=42)
    loci: int = Field(default=50, ge=1, le=500)
    initial_allele_freq_mode: Literal["random", "fixed"] = "random"
    carrying_capacity: int = Field(default=100, ge=2, le=2000)
    mean_offspring_per_pair: float = Field(default=4.0, ge=0.5, le=20.0)
    lethal_equivalents: float = Field(default=3.0, ge=0.0, le=20.0)
    quasi_extinction_threshold: int = Field(default=2, ge=1, le=100)
    rescue: RescueConfig = Field(default_factory=RescueConfig)
