package com.minierp.config.security;

import java.util.List;

/** 토큰에서 꺼낸 로그인 사용자. SecurityContext의 principal로 쓴다. */
public record LoginUser(String userId, String userName, List<String> roles) {

    public boolean isAdmin() {
        return roles.contains("ADMIN");
    }
}
