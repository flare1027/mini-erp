package com.minierp.domain.auth.dto;

import java.time.LocalDateTime;

/** 로그인 검증용. 비밀번호 해시를 담으므로 응답으로 내보내지 않는다. */
public record AuthUser(String userId, String password, String userName, String status, int loginFailCount,
                       LocalDateTime lockedUntil) {
}
