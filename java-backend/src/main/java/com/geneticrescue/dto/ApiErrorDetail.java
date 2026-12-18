package com.geneticrescue.dto;

import java.util.List;

public record ApiErrorDetail(
        String code,
        String message,
        List<String> details
) {
}
