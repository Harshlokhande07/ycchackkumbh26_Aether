package com.geneticrescue.controller;

import com.geneticrescue.config.EngineProperties;
import com.geneticrescue.dto.HealthResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final EngineProperties engineProperties;
    private final RestClient restClient;

    public HealthController(EngineProperties engineProperties, RestClient engineRestClient) {
        this.engineProperties = engineProperties;
        this.restClient = engineRestClient;
    }

    @GetMapping("/health")
    public ResponseEntity<HealthResponse> health() {
        Map<String, String> engineStatuses = new LinkedHashMap<>();
        boolean allUp = true;

        for (Map.Entry<String, String> entry : engineProperties.asUrlMap().entrySet()) {
            String status = checkEngine(entry.getValue());
            if (!"UP".equals(status)) {
                allUp = false;
            }
            engineStatuses.put(entry.getKey(), status);
        }

        String overall = allUp ? "UP" : "DEGRADED";
        return ResponseEntity.ok(new HealthResponse(overall, "UP", engineStatuses));
    }

    private String checkEngine(String baseUrl) {
        try {
            ResponseEntity<String> response = restClient.get()
                    .uri(baseUrl + "/health")
                    .retrieve()
                    .toEntity(String.class);
            return response.getStatusCode().is2xxSuccessful() ? "UP" : "DOWN";
        } catch (Exception ex) {
            return "DOWN";
        }
    }
}
