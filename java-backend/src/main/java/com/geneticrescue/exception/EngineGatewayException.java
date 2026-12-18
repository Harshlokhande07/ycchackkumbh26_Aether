package com.geneticrescue.exception;

import org.springframework.http.HttpStatus;

public class EngineGatewayException extends RuntimeException {

    private final String module;
    private final String code;
    private final HttpStatus httpStatus;

    public EngineGatewayException(String module, String code, HttpStatus httpStatus, String message) {
        super(message);
        this.module = module;
        this.code = code;
        this.httpStatus = httpStatus;
    }

    public String getModule() {
        return module;
    }

    public String getCode() {
        return code;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
