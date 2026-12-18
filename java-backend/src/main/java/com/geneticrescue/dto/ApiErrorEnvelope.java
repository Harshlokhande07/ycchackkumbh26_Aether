package com.geneticrescue.dto;

public record ApiErrorEnvelope(
        String status,
        String module,
        ApiErrorDetail error
) {
}
