package com.geneticrescue.exception;

import com.geneticrescue.dto.ApiErrorDetail;
import com.geneticrescue.dto.ApiErrorEnvelope;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorEnvelope> handleValidation(
            MethodArgumentNotValidException ex,
            HttpServletRequest request
    ) {
        List<String> details = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(FieldError::getDefaultMessage)
                .toList();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                new ApiErrorEnvelope(
                        "error",
                        resolveModule(request.getRequestURI()),
                        new ApiErrorDetail("INVALID_INPUT", "Request validation failed", details)
                )
        );
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorEnvelope> handleUnreadable(
            HttpMessageNotReadableException ex,
            HttpServletRequest request
    ) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                new ApiErrorEnvelope(
                        "error",
                        resolveModule(request.getRequestURI()),
                        new ApiErrorDetail("INVALID_INPUT", "Malformed JSON request body", List.of())
                )
        );
    }

    @ExceptionHandler(EngineGatewayException.class)
    public ResponseEntity<ApiErrorEnvelope> handleEngineGateway(EngineGatewayException ex) {
        return ResponseEntity.status(ex.getHttpStatus()).body(
                new ApiErrorEnvelope(
                        "error",
                        ex.getModule(),
                        new ApiErrorDetail(ex.getCode(), ex.getMessage(), List.of())
                )
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorEnvelope> handleGeneric(Exception ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                new ApiErrorEnvelope(
                        "error",
                        resolveModule(request.getRequestURI()),
                        new ApiErrorDetail("INTERNAL_ERROR", "Unexpected gateway error", List.of())
                )
        );
    }

    private String resolveModule(String uri) {
        if (uri == null) {
            return "gateway";
        }
        if (uri.contains("/genomics")) {
            return "genomics";
        }
        if (uri.contains("/crispr")) {
            return "crispr";
        }
        if (uri.contains("/population")) {
            return "population";
        }
        if (uri.contains("/rewilding")) {
            return "rewilding";
        }
        if (uri.contains("/benchmark")) {
            return "benchmark";
        }
        return "gateway";
    }
}
