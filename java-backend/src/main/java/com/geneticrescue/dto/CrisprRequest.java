package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CrisprRequest(
        @NotBlank(message = "sequence is required")
        @Size(max = 2000000, message = "sequence exceeds 2000000 character limit")
        String sequence,

        @JsonProperty("reference_sequence")
        @JsonAlias("reference")
        String referenceSequence,

        @NotBlank(message = "pam is required")
        String pam,

        @NotNull(message = "guide_length is required")
        @Min(value = 15, message = "guide_length must be at least 15")
        @Max(value = 30, message = "guide_length must be at most 30")
        @JsonProperty("guide_length")
        Integer guideLength,

        @Min(value = 0, message = "mismatch_threshold must be at least 0")
        @Max(value = 8, message = "mismatch_threshold must be at most 8")
        @JsonProperty("mismatch_threshold")
        Integer mismatchThreshold
) {
    public CrisprRequest {
        if (pam == null) {
            pam = "NGG";
        }
        if (guideLength == null) {
            guideLength = 20;
        }
        if (mismatchThreshold == null) {
            mismatchThreshold = 4;
        }
    }
}
