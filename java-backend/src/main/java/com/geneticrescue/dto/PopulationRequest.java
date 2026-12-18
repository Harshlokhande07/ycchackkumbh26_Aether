package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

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
        Integer seed,

        @Min(value = 1, message = "loci must be at least 1")
        @Max(value = 500, message = "loci must be at most 500")
        Integer loci,

        @Pattern(regexp = "random|fixed", message = "initial_allele_freq_mode must be random or fixed")
        @JsonProperty("initial_allele_freq_mode")
        String initialAlleleFreqMode,

        @Min(value = 2, message = "carrying_capacity must be at least 2")
        @Max(value = 2000, message = "carrying_capacity must be at most 2000")
        @JsonProperty("carrying_capacity")
        Integer carryingCapacity,

        @DecimalMin(value = "0.5", message = "mean_offspring_per_pair must be >= 0.5")
        @DecimalMax(value = "20.0", message = "mean_offspring_per_pair must be <= 20.0")
        @JsonProperty("mean_offspring_per_pair")
        Double meanOffspringPerPair,

        @DecimalMin(value = "0.0", message = "lethal_equivalents must be >= 0.0")
        @DecimalMax(value = "20.0", message = "lethal_equivalents must be <= 20.0")
        @JsonProperty("lethal_equivalents")
        Double lethalEquivalents,

        @Min(value = 1, message = "quasi_extinction_threshold must be >= 1")
        @Max(value = 100, message = "quasi_extinction_threshold must be <= 100")
        @JsonProperty("quasi_extinction_threshold")
        Integer quasiExtinctionThreshold,

        @Valid
        RescueConfig rescue
) {
    public record RescueConfig(
            @Min(value = 1, message = "rescue.generation must be >= 1")
            @Max(value = 500, message = "rescue.generation must be <= 500")
            Integer generation,

            @Min(value = 0, message = "rescue.migrants must be >= 0")
            @Max(value = 100, message = "rescue.migrants must be <= 100")
            Integer migrants,

            @DecimalMin(value = "0.0", message = "rescue.donor_diversity must be >= 0.0")
            @DecimalMax(value = "1.0", message = "rescue.donor_diversity must be <= 1.0")
            @JsonProperty("donor_diversity")
            Double donorDiversity,

            @JsonProperty("migrants_reproduce")
            Boolean migrantsReproduce
    ) {
        public RescueConfig {
            if (generation == null) {
                generation = 10;
            }
            if (migrants == null) {
                migrants = 4;
            }
            if (donorDiversity == null) {
                donorDiversity = 0.5;
            }
            if (migrantsReproduce == null) {
                migrantsReproduce = Boolean.TRUE;
            }
        }
    }

    public PopulationRequest {
        if (loci == null) {
            loci = 50;
        }
        if (initialAlleleFreqMode == null) {
            initialAlleleFreqMode = "random";
        }
        if (carryingCapacity == null) {
            carryingCapacity = 100;
        }
        if (meanOffspringPerPair == null) {
            meanOffspringPerPair = 4.0;
        }
        if (lethalEquivalents == null) {
            lethalEquivalents = 3.0;
        }
        if (quasiExtinctionThreshold == null) {
            quasiExtinctionThreshold = 2;
        }
        if (rescue == null) {
            rescue = new RescueConfig(10, 4, 0.5, Boolean.TRUE);
        }
    }
}
