package com.geneticrescue.dto;

import java.util.Map;

public record HealthResponse(
        String status,
        String gateway,
        Map<String, String> engines
) {
}
