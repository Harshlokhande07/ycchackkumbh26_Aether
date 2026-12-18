package com.geneticrescue.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record PopulationRequest(
        @NotNull(message = "founders is required")
        @Min(value = 2, message = "founders must be at least 2")
        @Max(value = 1000, message = "founders must be at most 1000")
        Integer founders,

        @NotNull(message = "generations is required")
        @Min(value = 1, message = "generations must be at least 1")
        @Max(value = 500, message = "generations must be at most 500")
        Integer generations,

        @NotNull(message = "replicates is required")
        @Min(value = 1, message = "replicates must be at least 1")
        @Max(value = 1000, message = "replicates must be at most 1000")
        Integer replicates,

        @NotNull(message = "seed is required")
        Integer seed
) {
}
