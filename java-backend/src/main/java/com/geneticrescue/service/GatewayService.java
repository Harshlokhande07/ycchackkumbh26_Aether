package com.geneticrescue.service;

import com.geneticrescue.client.EngineClient;
import com.geneticrescue.dto.ApiEnvelope;
import com.geneticrescue.dto.CrisprRequest;
import com.geneticrescue.dto.GenomicsRequest;
import com.geneticrescue.dto.PopulationRequest;
import com.geneticrescue.dto.RewildingRequest;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Map;

@Service
public class GatewayService {

    private final EngineClient engineClient;
    private final BenchmarkService benchmarkService;

    public GatewayService(EngineClient engineClient, BenchmarkService benchmarkService) {
        this.engineClient = engineClient;
        this.benchmarkService = benchmarkService;
    }

    public ApiEnvelope<Map<String, Object>> analyzeGenomics(GenomicsRequest request) {
        ApiEnvelope<Map<String, Object>> envelope = engineClient.post("genomics", "/analyze", request);
        int variantCount = collectionSize(envelope.data().get("variants"));
        Object methodObj = envelope.data().getOrDefault("method", "unknown");
        String inputSummary = request.speciesA() + " (" + request.sequenceA().length()
                + " chars) vs " + request.speciesB() + " (" + request.sequenceB().length() + " chars)";
        benchmarkService.recordRun(
                "genomics",
                envelope.executionTimeMs(),
                inputSummary,
                variantCount + " variants (" + methodObj + ")",
                null
        );
        return envelope;
    }

    public ApiEnvelope<Map<String, Object>> analyzeCrispr(CrisprRequest request) {
        ApiEnvelope<Map<String, Object>> envelope = engineClient.post("crispr", "/analyze", request);
        Object generated = envelope.data().get("guides_generated");
        int guideCount = generated instanceof Number n
                ? n.intValue()
                : collectionSize(envelope.data().get("guides"));
        benchmarkService.recordRun(
                "crispr",
                envelope.executionTimeMs(),
                "PAM " + request.pam() + ", len " + request.guideLength() + ", mm " + request.mismatchThreshold(),
                guideCount + " guides",
                null
        );
        return envelope;
    }

    public ApiEnvelope<Map<String, Object>> simulatePopulation(PopulationRequest request) {
        ApiEnvelope<Map<String, Object>> envelope = engineClient.post("population", "/simulate", request);
        benchmarkService.recordRun(
                "population",
                envelope.executionTimeMs(),
                request.founders() + " founders, " + request.generations() + " gen, " + request.loci() + " loci",
                request.replicates() + " replicates (rescue gen " + request.rescue().generation() + ")",
                request.seed()
        );
        return envelope;
    }

    public ApiEnvelope<Map<String, Object>> simulateRewilding(RewildingRequest request) {
        ApiEnvelope<Map<String, Object>> envelope = engineClient.post("rewilding", "/simulate", request);
        Object suitable = envelope.data().getOrDefault("suitable_area_km2", 0);
        String regionLabel = request.region() != null && !request.region().isBlank()
                ? request.region()
                : "synthetic";
        int cells = request.grid().rows() * request.grid().cols();
        benchmarkService.recordRun(
                "rewilding",
                envelope.executionTimeMs(),
                regionLabel + " (+" + request.warmingCelsius() + "C, " + cells + " cells)",
                suitable + " km2 suitable",
                request.grid().seed()
        );
        return envelope;
    }

    private int collectionSize(Object value) {
        if (value instanceof Collection<?> collection) {
            return collection.size();
        }
        return 0;
    }
}
