package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.geneticrescue.validation.ValidFasta;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GenomicsRequest(
        @NotBlank(message = "sequence_a is required")
        @Size(max = 2000000, message = "sequence_a exceeds 2000000 character limit")
        @ValidFasta
        @JsonProperty("sequence_a")
        String sequenceA,

        @NotBlank(message = "sequence_b is required")
        @Size(max = 2000000, message = "sequence_b exceeds 2000000 character limit")
        @ValidFasta
        @JsonProperty("sequence_b")
        String sequenceB,

        @NotBlank(message = "species_a is required")
        @JsonProperty("species_a")
        String speciesA,

        @NotBlank(message = "species_b is required")
        @JsonProperty("species_b")
        String speciesB
) {
}
