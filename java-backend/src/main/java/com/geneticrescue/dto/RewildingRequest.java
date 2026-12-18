package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record RewildingRequest(
        @Size(max = 120, message = "species_name must be <= 120 characters")
        @JsonProperty("species_name")
        String speciesName,

        @Size(max = 120, message = "region must be <= 120 characters")
        String region,

        @NotNull(message = "warming_celsius is required")
        @DecimalMin(value = "-5.0", message = "warming_celsius must be at least -5.0")
        @DecimalMax(value = "10.0", message = "warming_celsius must be at most 10.0")
        @JsonProperty("warming_celsius")
        Double warmingCelsius,

        @Valid
        BaselineEnvironment baseline,

        @Valid
        FactorWeights weights,

        @Valid
        GridConfig grid
) {
    public record BaselineEnvironment(
            @DecimalMin(value = "-40.0", message = "temperature_c must be >= -40.0")
            @DecimalMax(value = "55.0", message = "temperature_c must be <= 55.0")
            @JsonProperty("temperature_c")
            Double temperatureC,

            @DecimalMin(value = "0.0", message = "precipitation_mm must be >= 0.0")
            @DecimalMax(value = "10000.0", message = "precipitation_mm must be <= 10000.0")
            @JsonProperty("precipitation_mm")
            Double precipitationMm,

            @DecimalMin(value = "0.0", message = "vegetation_index must be >= 0.0")
            @DecimalMax(value = "1.0", message = "vegetation_index must be <= 1.0")
            @JsonProperty("vegetation_index")
            Double vegetationIndex,

            @DecimalMin(value = "0.0", message = "water_availability must be >= 0.0")
            @DecimalMax(value = "1.0", message = "water_availability must be <= 1.0")
            @JsonProperty("water_availability")
            Double waterAvailability,

            @DecimalMin(value = "0.0", message = "habitat_area_km2 must be >= 0.0")
            @DecimalMax(value = "100000.0", message = "habitat_area_km2 must be <= 100000.0")
            @JsonProperty("habitat_area_km2")
            Double habitatAreaKm2,

            @DecimalMin(value = "0.0", message = "fragmentation must be >= 0.0")
            @DecimalMax(value = "1.0", message = "fragmentation must be <= 1.0")
            Double fragmentation,

            @DecimalMin(value = "0.0", message = "human_disturbance must be >= 0.0")
            @DecimalMax(value = "1.0", message = "human_disturbance must be <= 1.0")
            @JsonProperty("human_disturbance")
            Double humanDisturbance
    ) {
    }

    public record FactorWeights(
            @DecimalMin(value = "0.0", message = "weights.temperature must be >= 0.0")
            Double temperature,
            @DecimalMin(value = "0.0", message = "weights.precipitation must be >= 0.0")
            Double precipitation,
            @DecimalMin(value = "0.0", message = "weights.vegetation must be >= 0.0")
            Double vegetation,
            @DecimalMin(value = "0.0", message = "weights.water must be >= 0.0")
            Double water,
            @DecimalMin(value = "0.0", message = "weights.area must be >= 0.0")
            Double area,
            @DecimalMin(value = "0.0", message = "weights.fragmentation must be >= 0.0")
            Double fragmentation,
            @DecimalMin(value = "0.0", message = "weights.disturbance must be >= 0.0")
            Double disturbance
    ) {
    }

    public record GridConfig(
            @Min(value = 2, message = "grid.rows must be >= 2")
            @Max(value = 30, message = "grid.rows must be <= 30")
            Integer rows,

            @Min(value = 2, message = "grid.cols must be >= 2")
            @Max(value = 30, message = "grid.cols must be <= 30")
            Integer cols,

            Integer seed
    ) {
        public GridConfig {
            if (rows == null) {
                rows = 8;
            }
            if (cols == null) {
                cols = 10;
            }
            if (seed == null) {
                seed = 42;
            }
        }
    }

    public RewildingRequest {
        if (speciesName == null || speciesName.isBlank()) {
            speciesName = "Sample species";
        }
        if (grid == null) {
            grid = new GridConfig(8, 10, 42);
        }
    }
}
