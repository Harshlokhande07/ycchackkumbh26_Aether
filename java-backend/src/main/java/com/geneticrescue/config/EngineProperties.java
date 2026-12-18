package com.geneticrescue.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.LinkedHashMap;
import java.util.Map;

@ConfigurationProperties(prefix = "geneticrescue.engines")
public record EngineProperties(
        int connectTimeoutMs,
        int readTimeoutMs,
        EngineEndpoint genomics,
        EngineEndpoint crispr,
        EngineEndpoint population,
        EngineEndpoint rewilding
) {
    public record EngineEndpoint(
            String url,
            int connectTimeoutMs,
            int readTimeoutMs
    ) {
    }

    public Map<String, String> asUrlMap() {
        Map<String, String> map = new LinkedHashMap<>();
        map.put("genomics", genomics.url());
        map.put("crispr", crispr.url());
        map.put("population", population.url());
        map.put("rewilding", rewilding.url());
        return map;
    }

    public EngineEndpoint forModule(String module) {
        return switch (module) {
            case "genomics" -> genomics;
            case "crispr" -> crispr;
            case "population" -> population;
            case "rewilding" -> rewilding;
            default -> throw new IllegalArgumentException("Unknown engine module: " + module);
        };
    }
}
