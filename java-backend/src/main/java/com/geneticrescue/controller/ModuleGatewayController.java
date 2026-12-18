package com.geneticrescue.controller;

import com.geneticrescue.dto.ApiEnvelope;
import com.geneticrescue.dto.BenchmarkData;
import com.geneticrescue.dto.CrisprRequest;
import com.geneticrescue.dto.GenomicsRequest;
import com.geneticrescue.dto.PopulationRequest;
import com.geneticrescue.dto.RewildingRequest;
import com.geneticrescue.service.BenchmarkService;
import com.geneticrescue.service.GatewayService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class ModuleGatewayController {

    private final GatewayService gatewayService;
    private final BenchmarkService benchmarkService;

    public ModuleGatewayController(GatewayService gatewayService, BenchmarkService benchmarkService) {
        this.gatewayService = gatewayService;
        this.benchmarkService = benchmarkService;
    }

    @PostMapping("/genomics/analyze")
    public ResponseEntity<ApiEnvelope<Map<String, Object>>> analyzeGenomics(
            @Valid @RequestBody GenomicsRequest request
    ) {
        return ResponseEntity.ok(gatewayService.analyzeGenomics(request));
    }

    @PostMapping("/crispr/analyze")
    public ResponseEntity<ApiEnvelope<Map<String, Object>>> analyzeCrispr(
            @Valid @RequestBody CrisprRequest request
    ) {
        return ResponseEntity.ok(gatewayService.analyzeCrispr(request));
    }

    @PostMapping("/population/simulate")
    public ResponseEntity<ApiEnvelope<Map<String, Object>>> simulatePopulation(
            @Valid @RequestBody PopulationRequest request
    ) {
        return ResponseEntity.ok(gatewayService.simulatePopulation(request));
    }

    @PostMapping("/rewilding/simulate")
    public ResponseEntity<ApiEnvelope<Map<String, Object>>> simulateRewilding(
            @Valid @RequestBody RewildingRequest request
    ) {
        return ResponseEntity.ok(gatewayService.simulateRewilding(request));
    }

    @GetMapping("/benchmark")
    public ResponseEntity<ApiEnvelope<BenchmarkData>> getBenchmark() {
        return ResponseEntity.ok(benchmarkService.getReport());
    }
}
