package com.geneticrescue.client;

import com.geneticrescue.config.EngineProperties;
import com.geneticrescue.dto.ApiEnvelope;
import com.geneticrescue.exception.EngineGatewayException;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.net.SocketTimeoutException;
import java.util.Map;

@Component
public class EngineClient {

    private static final ParameterizedTypeReference<ApiEnvelope<Map<String, Object>>> ENVELOPE_TYPE =
            new ParameterizedTypeReference<>() {
            };

    private final EngineProperties properties;
    private final Map<String, RestClient> moduleRestClients;

    public EngineClient(EngineProperties properties, Map<String, RestClient> moduleRestClients) {
        this.properties = properties;
        this.moduleRestClients = moduleRestClients;
    }

    public ApiEnvelope<Map<String, Object>> post(String module, String path, Object payload) {
        String baseUrl = properties.forModule(module).url();
        RestClient client = moduleRestClients.get(module);
        long startNs = System.nanoTime();

        try {
            ApiEnvelope<Map<String, Object>> response = client.post()
                    .uri(baseUrl + path)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(ENVELOPE_TYPE);

            if (response == null || response.data() == null) {
                throw new EngineGatewayException(
                        module,
                        "ENGINE_ERROR",
                        HttpStatus.BAD_GATEWAY,
                        "Engine returned empty response"
                );
            }
            long measuredMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);
            return new ApiEnvelope<>(
                    response.status(),
                    response.module(),
                    measuredMs,
                    response.data()
            );
        } catch (EngineGatewayException ex) {
            throw ex;
        } catch (RestClientResponseException ex) {
            int status = ex.getStatusCode().value();
            if (status == 400 || status == 422) {
                throw new EngineGatewayException(
                        module,
                        "INVALID_INPUT",
                        HttpStatus.BAD_REQUEST,
                        "Invalid input rejected by " + module + " engine"
                );
            }
            throw new EngineGatewayException(
                    module,
                    "ENGINE_ERROR",
                    HttpStatus.BAD_GATEWAY,
                    "Engine returned HTTP " + ex.getStatusCode().value()
            );
        } catch (RestClientException ex) {
            if (isTimeout(ex)) {
                throw new EngineGatewayException(
                        module,
                        "ENGINE_TIMEOUT",
                        HttpStatus.GATEWAY_TIMEOUT,
                        "Engine request timed out"
                );
            }
            throw new EngineGatewayException(
                    module,
                    "ENGINE_UNAVAILABLE",
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Engine service is unavailable"
            );
        }
    }

    private boolean isTimeout(Throwable ex) {
        Throwable current = ex;
        while (current != null) {
            if (current instanceof SocketTimeoutException) {
                return true;
            }
            String message = current.getMessage();
            if (message != null && message.toLowerCase().contains("timed out")) {
                return true;
            }
            current = current.getCause();
        }
        return false;
    }
}
