package com.geneticrescue.dto;

import java.util.List;

public record BenchmarkData(
        boolean demo,
        List<BenchmarkModuleEntry> modules,
        List<String> limitations
) {
}
