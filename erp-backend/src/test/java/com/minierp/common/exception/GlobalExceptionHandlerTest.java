package com.minierp.common.exception;

import com.minierp.common.api.ApiResponse;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import static org.assertj.core.api.Assertions.assertThat;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void 없는_주소는_404_C004() {
        ResponseEntity<ApiResponse<Void>> res =
                handler.handleNoResource(new NoResourceFoundException(HttpMethod.GET, "api/nope"));

        assertThat(res.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(res.getBody().error().code()).isEqualTo(ErrorCode.NOT_FOUND.code());
    }
}
