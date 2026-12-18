package com.geneticrescue.client;

import com.github.tomakehurst.wiremock.WireMockServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.wireMockConfig;
import static org.hamcrest.Matchers.greaterThan;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EngineClientWireMockTest {

    private static final WireMockServer wireMock = new WireMockServer(wireMockConfig().dynamicPort());

    @Autowired
    private MockMvc mockMvc;

    @BeforeAll
    static void startServer() {
        wireMock.start();
    }

    @AfterAll
    static void stopServer() {
        wireMock.stop();
    }

    @BeforeEach
    void resetStubs() {
        if (!wireMock.isRunning()) {
            wireMock.start();
        }
        wireMock.resetAll();
    }

    @DynamicPropertySource
    static void overrideProperties(DynamicPropertyRegistry registry) {
        registry.add("geneticrescue.engines.genomics.url", wireMock::baseUrl);
        registry.add("geneticrescue.engines.genomics.read-timeout-ms", () -> "400");
        registry.add("geneticrescue.engines.crispr.url", wireMock::baseUrl);
        registry.add("geneticrescue.engines.population.url", wireMock::baseUrl);
        registry.add("geneticrescue.engines.rewilding.url", () -> "http://127.0.0.1:59999");
    }

    @Test
    void engine200MeasuresRoundTripTimeAndRecordsBenchmark() throws Exception {
        wireMock.stubFor(post(urlEqualTo("/analyze"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withFixedDelay(40)
                        .withHeader("Content-Type", "application/json")
                        .withBody("{\"status\":\"success\",\"module\":\"genomics\",\"execution_time_ms\":0,\"data\":{\"demo\":true,\"variants\":[],\"custom_nested\":{\"k\":1}}}")));

        String body = "{\"sequence_a\":\"ATGC\",\"sequence_b\":\"ATGG\",\"species_a\":\"A\",\"species_b\":\"B\"}";
        mockMvc.perform(MockMvcRequestBuilders.post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"))
                .andExpect(jsonPath("$.execution_time_ms").value(greaterThan(0)))
                .andExpect(jsonPath("$.data.custom_nested.k").value(1));

        mockMvc.perform(get("/api/benchmark"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.modules[0].module").value("genomics"))
                .andExpect(jsonPath("$.data.modules[0].execution_time_ms").value(greaterThan(0)));
    }

    @Test
    void engine422MapsTo400InvalidInput() throws Exception {
        wireMock.stubFor(post(urlEqualTo("/analyze"))
                .willReturn(aResponse()
                        .withStatus(422)
                        .withHeader("Content-Type", "application/json")
                        .withBody("{\"status\":\"error\",\"module\":\"genomics\",\"error\":{\"code\":\"INVALID_INPUT\",\"message\":\"Bad base\"}}")));

        String body = "{\"sequence_a\":\"ATGC\",\"sequence_b\":\"ATGG\",\"species_a\":\"A\",\"species_b\":\"B\"}";
        mockMvc.perform(MockMvcRequestBuilders.post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.error.code").value("INVALID_INPUT"));
    }

    @Test
    void engine500MapsTo502EngineError() throws Exception {
        wireMock.stubFor(post(urlEqualTo("/analyze"))
                .willReturn(aResponse().withStatus(500).withBody("Internal error")));

        String body = "{\"sequence_a\":\"ATGC\",\"sequence_b\":\"ATGG\",\"species_a\":\"A\",\"species_b\":\"B\"}";
        mockMvc.perform(MockMvcRequestBuilders.post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.error.code").value("ENGINE_ERROR"));
    }

    @Test
    void slowEngineMapsTo504EngineTimeout() throws Exception {
        wireMock.stubFor(post(urlEqualTo("/analyze"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withFixedDelay(1200)
                        .withHeader("Content-Type", "application/json")
                        .withBody("{\"status\":\"success\",\"module\":\"genomics\",\"execution_time_ms\":1200,\"data\":{}}")));

        String body = "{\"sequence_a\":\"ATGC\",\"sequence_b\":\"ATGG\",\"species_a\":\"A\",\"species_b\":\"B\"}";
        mockMvc.perform(MockMvcRequestBuilders.post("/api/genomics/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isGatewayTimeout())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.error.code").value("ENGINE_TIMEOUT"));
    }

    @Test
    void connectionRefusedMapsTo503EngineUnavailable() throws Exception {
        String body = "{\"warming_celsius\":2.5,\"region\":\"Arctic\"}";
        mockMvc.perform(MockMvcRequestBuilders.post("/api/rewilding/simulate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.module").value("rewilding"))
                .andExpect(jsonPath("$.error.code").value("ENGINE_UNAVAILABLE"));
    }
}
