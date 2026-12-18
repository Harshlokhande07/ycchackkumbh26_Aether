package com.geneticrescue.service;

import com.geneticrescue.dto.ApiEnvelope;
import com.geneticrescue.dto.BenchmarkData;
import com.geneticrescue.dto.BenchmarkModuleEntry;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class BenchmarkService {

    private static final List<String> SCIENTIFIC_LIMITATIONS = List.of(
            "Comparative genomics alignment and variant calls depend on input sequence quality and completeness.",
            "CRISPR candidate ranking is computational only and does not replace experimental off-target validation.",
            "Population genetic rescue simulations rely on simplified demographic and mating assumptions.",
            "Ecological rewilding suitability grids reflect macro-climatic projections and exclude fine-scale biotic interactions."
    );

    private final Map<String, BenchmarkModuleEntry> lastRuns = new ConcurrentHashMap<>();

    public void recordRun(
            String module,
            long executionTimeMs,
            String inputSummary,
            String outputSummary,
            Integer seed
    ) {
        lastRuns.put(
                module,
                new BenchmarkModuleEntry(module, executionTimeMs, inputSummary, outputSummary, seed)
        );
    }

    public ApiEnvelope<BenchmarkData> getReport() {
        List<BenchmarkModuleEntry> entries = new ArrayList<>();
        for (String module : List.of("genomics", "crispr", "population", "rewilding")) {
            BenchmarkModuleEntry entry = lastRuns.get(module);
            if (entry != null) {
                entries.add(entry);
            }
        }
        return new ApiEnvelope<>(
                "success",
                "benchmark",
                0L,
                new BenchmarkData(false, entries, SCIENTIFIC_LIMITATIONS)
        );
    }
}
