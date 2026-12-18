package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.geneticrescue.validation.ValidFasta;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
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
        String speciesB,

        @Pattern(regexp = "global", message = "mode must be 'global'")
        String mode,

        @Min(value = 1, message = "match must be at least 1")
        @Max(value = 20, message = "match must be at most 20")
        Integer match,

        @Min(value = -20, message = "mismatch must be at least -20")
        @Max(value = 0, message = "mismatch must be at most 0")
        Integer mismatch,

        @Min(value = -50, message = "gap_open must be at least -50")
        @Max(value = 0, message = "gap_open must be <= 0")
        @JsonProperty("gap_open")
        Integer gapOpen,

        @Min(value = -20, message = "gap_extend must be at least -20")
        @Max(value = 0, message = "gap_extend must be <= 0")
        @JsonProperty("gap_extend")
        Integer gapExtend,

        @Min(value = 1, message = "min_conserved_length must be >= 1")
        @Max(value = 1000, message = "min_conserved_length must be <= 1000")
        @JsonProperty("min_conserved_length")
        Integer minConservedLength,

        @Pattern(regexp = "auto|true|false", message = "coding must be auto, true, or false")
        String coding,

        @Min(value = 1, message = "genetic_code must be 1")
        @Max(value = 1, message = "genetic_code must be 1")
        @JsonProperty("genetic_code")
        Integer geneticCode,

        @Min(value = 60, message = "max_alignment_columns_returned must be >= 60")
        @Max(value = 100000, message = "max_alignment_columns_returned must be <= 100000")
        @JsonProperty("max_alignment_columns_returned")
        Integer maxAlignmentColumnsReturned
) {
    public GenomicsRequest {
        if (mode == null) {
            mode = "global";
        }
        if (match == null) {
            match = 2;
        }
        if (mismatch == null) {
            mismatch = -1;
        }
        if (gapOpen == null) {
            gapOpen = -5;
        }
        if (gapExtend == null) {
            gapExtend = -1;
        }
        if (minConservedLength == null) {
            minConservedLength = 10;
        }
        if (coding == null) {
            coding = "auto";
        }
        if (geneticCode == null) {
            geneticCode = 1;
        }
    }
}
