package com.geneticrescue.controller;

import com.geneticrescue.config.CorsConfig;
import com.geneticrescue.dto.ApiEnvelope;
import com.geneticrescue.dto.BenchmarkData;
import com.geneticrescue.service.BenchmarkService;
import com.geneticrescue.service.GatewayService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ModuleGatewayController.class)
@Import(CorsConfig.class)
class ModuleGatewayControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GatewayService gatewayService;

    @MockitoBean
    private BenchmarkService benchmarkService;

    @Test
    void validGenomicsRequestReturns200Envelope() throws Exception {
        when(gatewayService.analyzeGenomics(any())).thenReturn(
                new ApiEnvelope<>("success", "genomics", 12L, Map.of("demo", true))
        );

        String body = """
                {
                  "sequence_a": ">seqA\\r\\nATGCn\\r\\n",
                  "sequence_b": ">seqB\\nATGGN",
                  "species_a": "Mammuthus",
                  "species_b": "Elephas"
                }
                """;

        mockMvc.perform(post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.module").value("genomics"))
                .andExpect(jsonPath("$.execution_time_ms").value(12))
                .andExpect(jsonPath("$.data.demo").value(true));
    }

    @Test
    void blankSpeciesReturns400InvalidInput() throws Exception {
        String body = """
                {
                  "sequence_a": "ATGC",
                  "sequence_b": "ATGG",
                  "species_a": "",
                  "species_b": "Elephas"
                }
                """;

        mockMvc.perform(post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.module").value("genomics"))
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void invalidFastaCharactersReturns400InvalidInput() throws Exception {
        String body = """
                {
                  "sequence_a": ">bad\\nATG123XYZ",
                  "sequence_b": "ATGG",
                  "species_a": "Mammuthus",
                  "species_b": "Elephas"
                }
                """;

        mockMvc.perform(post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void outOfRangePopulationAndCrisprReturn400() throws Exception {
        mockMvc.perform(post("/api/population/simulate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"founders\":1,\"generations\":50,\"replicates\":10,\"seed\":42}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));

        mockMvc.perform(post("/api/crispr/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"sequence\":\"ATGCGG\",\"pam\":\"NGG\",\"guide_length\":5}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void benchmarkReturnsEmptyModulesWhenNoRunsRecorded() throws Exception {
        when(benchmarkService.getReport()).thenReturn(
                new ApiEnvelope<>("success", "benchmark", 0L, new BenchmarkData(false, List.of(), List.of("lim")))
        );

        mockMvc.perform(get("/api/benchmark"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.module").value("benchmark"))
                .andExpect(jsonPath("$.data.modules").isArray())
                .andExpect(jsonPath("$.data.modules").isEmpty());
    }

    @Test
    void oversizeSequenceReturns400InvalidInput() throws Exception {
        String hugeSeq = "A".repeat(2_000_005);
        String body = "{\"sequence_a\":\"" + hugeSeq + "\",\"sequence_b\":\"ATGG\",\"species_a\":\"A\",\"species_b\":\"B\"}";

        mockMvc.perform(post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.module").value("genomics"))
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void outOfRangeGenomicsOptionalFieldsReturn400() throws Exception {
        String body = """
                {
                  "sequence_a": "ATGC",
                  "sequence_b": "ATGG",
                  "species_a": "A",
                  "species_b": "B",
                  "gap_open": 2,
                  "min_conserved_length": 0
                }
                """;

        mockMvc.perform(post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void outOfRangeNestedPopulationRescueReturns400() throws Exception {
        String body = """
                {
                  "founders": 12,
                  "generations": 50,
                  "replicates": 20,
                  "seed": 42,
                  "loci": 999,
                  "rescue": { "generation": 10, "migrants": 4, "donor_diversity": 1.5 }
                }
                """;

        mockMvc.perform(post("/api/population/simulate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void outOfRangeRewildingGridAndWeightsReturn400() throws Exception {
        String body = """
                {
                  "warming_celsius": 2.5,
                  "region": "Alpine",
                  "weights": { "temperature": -0.2 },
                  "grid": { "rows": 99, "cols": 10, "seed": 42 }
                }
                """;

        mockMvc.perform(post("/api/rewilding/simulate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void corsAllowsFrontendOrigin() throws Exception {
        mockMvc.perform(options("/api/genomics/analyze")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }
}
