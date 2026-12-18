package com.geneticrescue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record ApiEnvelope<T>(
        String status,
        String module,
        @JsonProperty("execution_time_ms") long executionTimeMs,
        T data
) {
}
