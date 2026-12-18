package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.geneticrescue.validation.ValidFasta;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CrisprRequest(
        @NotBlank(message = "sequence is required")
        @Size(max = 2000000, message = "sequence exceeds 2000000 character limit")
        @ValidFasta
        String sequence,

        String reference,

        @NotBlank(message = "pam is required")
        String pam,

        @NotNull(message = "guide_length is required")
        @Min(value = 15, message = "guide_length must be at least 15")
        @Max(value = 30, message = "guide_length must be at most 30")
        @JsonProperty("guide_length")
        Integer guideLength
) {
}
