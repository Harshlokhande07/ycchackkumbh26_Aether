package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record BenchmarkModuleEntry(
        String module,
        @JsonProperty("execution_time_ms") Long executionTimeMs,
        @JsonProperty("input_summary") String inputSummary,
        @JsonProperty("output_summary") String outputSummary,
        Integer seed
) {
}
