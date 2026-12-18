package com.geneticrescue.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.LinkedHashMap;
import java.util.Map;

@ConfigurationProperties(prefix = "geneticrescue.engines")
public record EngineProperties(
        int connectTimeoutMs,
        int readTimeoutMs,
        String genomicsUrl,
        String crisprUrl,
        String populationUrl,
        String rewildingUrl
) {
    public Map<String, String> asUrlMap() {
        Map<String, String> map = new LinkedHashMap<>();
        map.put("genomics", genomicsUrl);
        map.put("crispr", crisprUrl);
        map.put("population", populationUrl);
        map.put("rewilding", rewildingUrl);
        return map;
    }
}
