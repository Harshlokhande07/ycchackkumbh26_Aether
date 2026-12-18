package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record RewildingRequest(
        @NotNull(message = "warming_celsius is required")
        @DecimalMin(value = "-5.0", message = "warming_celsius must be at least -5.0")
        @DecimalMax(value = "10.0", message = "warming_celsius must be at most 10.0")
        @JsonProperty("warming_celsius")
        Double warmingCelsius,

        String region
) {
}
