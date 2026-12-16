package com.wdd.studentmanager.common;

import org.springframework.http.HttpStatus;

/**
 * 业务异常，由 Service 抛出，由 GlobalExceptionHandler 统一转换为 JSON。
 */
public class BusinessException extends RuntimeException {

    private final int code;
    private final HttpStatus status;

    public BusinessException(ErrorCode errorCode) {
        this(errorCode, errorCode.getMessage());
    }

    public BusinessException(ErrorCode errorCode, String message) {
        super(message);
        this.code = errorCode.getCode();
        HttpStatus resolved = HttpStatus.resolve(errorCode.getCode());
        this.status = resolved != null ? resolved : HttpStatus.INTERNAL_SERVER_ERROR;
    }

    public int getCode() {
        return code;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
