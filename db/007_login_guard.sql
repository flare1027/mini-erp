-- 로그인 시도 제한: 비밀번호를 연속으로 틀린 횟수와 잠금 해제 시각.
ALTER TABLE TB_USER ADD (
    LOGIN_FAIL_COUNT NUMBER(3) DEFAULT 0 NOT NULL,
    LOCKED_UNTIL     TIMESTAMP
);

COMMIT;
