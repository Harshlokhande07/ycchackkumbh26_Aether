package com.geneticrescue.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.Map;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient engineRestClient(EngineProperties properties) {
        return buildClient(properties.connectTimeoutMs(), properties.readTimeoutMs());
    }

    @Bean
    public Map<String, RestClient> moduleRestClients(EngineProperties properties) {
        return Map.of(
                "genomics", buildClient(properties.genomics().connectTimeoutMs(), properties.genomics().readTimeoutMs()),
                "crispr", buildClient(properties.crispr().connectTimeoutMs(), properties.crispr().readTimeoutMs()),
                "population", buildClient(properties.population().connectTimeoutMs(), properties.population().readTimeoutMs()),
                "rewilding", buildClient(properties.rewilding().connectTimeoutMs(), properties.rewilding().readTimeoutMs())
        );
    }

    private RestClient buildClient(int connectTimeoutMs, int readTimeoutMs) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(connectTimeoutMs));
        factory.setReadTimeout(Duration.ofMillis(readTimeoutMs));
        return RestClient.builder().requestFactory(factory).build();
    }
}
