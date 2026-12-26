package com.minierp.domain.auth.dto;

import java.util.List;

public record LoginResponse(String accessToken, String userId, String userName, List<String> roles) {
}
