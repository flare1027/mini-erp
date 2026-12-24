package com.minierp.domain.system;

import com.minierp.common.api.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    private final HealthMapper healthMapper;

    public HealthController(HealthMapper healthMapper) {
        this.healthMapper = healthMapper;
    }

    @GetMapping("/api/health")
    public ApiResponse<Map<String, String>> health() {
        String db;
        try {
            db = healthMapper.ping() == 1 ? "UP" : "DOWN";
        } catch (Exception e) {
            db = "DOWN";
        }
        return ApiResponse.ok(Map.of("app", "UP", "db", db));
    }
}
