package com.minierp.domain.auth;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.JwtProvider;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.auth.dto.AuthUser;
import com.minierp.domain.auth.dto.LoginRequest;
import com.minierp.domain.auth.dto.LoginResponse;
import com.minierp.domain.auth.dto.SignupRequest;
import com.minierp.domain.auth.dto.SignupResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    UserMapper userMapper;

    @Mock
    PasswordEncoder passwordEncoder;

    @Mock
    JwtProvider jwtProvider;

    AuthService authService;

    /** 2026-12-26 10:00 고정 */
    private final Clock clock = Clock.fixed(LocalDateTime.of(2026, 12, 26, 10, 0).atZone(ZoneId.systemDefault()).toInstant(),
            ZoneId.systemDefault());
    private final LocalDateTime now = LocalDateTime.now(clock);

    @BeforeEach
    void setUp() {
        authService = new AuthService(userMapper, passwordEncoder, jwtProvider, clock, false);
    }

    private static AuthUser user(String status, int fails, LocalDateTime lockedUntil) {
        return new AuthUser("hong", "HASHED", "홍길동", status, fails, lockedUntil);
    }

    private final SignupRequest request =
            new SignupRequest("hong", "password123", "홍길동", "hong@example.com");

    @Test
    void 회원가입하면_비밀번호는_해시로_저장하고_USER_역할을_준다() {
        given(userMapper.existsByUserId("hong")).willReturn(false);
        given(passwordEncoder.encode("password123")).willReturn("HASHED");

        SignupResponse response = authService.signup(request);

        verify(userMapper).insertUser("hong", "HASHED", "홍길동", "hong@example.com");
        verify(userMapper).insertUserRole("hong", AuthService.DEFAULT_ROLE);
        assertThat(response).isEqualTo(new SignupResponse("hong", "홍길동"));
    }

    @Test
    void 아이디가_이미_있으면_DUPLICATED이고_저장하지_않는다() {
        given(userMapper.existsByUserId("hong")).willReturn(true);

        assertThatThrownBy(() -> authService.signup(request))
                .isInstanceOf(BusinessException.class)
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.DUPLICATED);
        verify(userMapper, never()).insertUser(anyString(), anyString(), anyString(), any());
    }

    @Test
    void 로그인에_성공하면_토큰과_역할을_돌려준다() {
        given(userMapper.findAuthUser("hong")).willReturn(user("ACTIVE", 0, null));
        given(passwordEncoder.matches("password123", "HASHED")).willReturn(true);
        given(userMapper.findRoles("hong")).willReturn(List.of("USER"));
        given(jwtProvider.createAccessToken(new LoginUser("hong", "홍길동", List.of("USER")))).willReturn("TOKEN");

        LoginResponse response = authService.login(new LoginRequest("hong", "password123"));

        assertThat(response).isEqualTo(new LoginResponse("TOKEN", "hong", "홍길동", List.of("USER")));
        verify(userMapper).updateLastLogin("hong");
    }

    @Test
    void 비밀번호가_틀리면_LOGIN_FAILED() {
        given(userMapper.findAuthUser("hong")).willReturn(user("ACTIVE", 0, null));
        given(passwordEncoder.matches("wrong-pass", "HASHED")).willReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("hong", "wrong-pass")))
                .isInstanceOf(BusinessException.class)
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.LOGIN_FAILED);
        verify(jwtProvider, never()).createAccessToken(any());
    }

    @Test
    void 잠긴_계정은_로그인할_수_없다() {
        given(userMapper.findAuthUser("hong")).willReturn(user("LOCKED", 0, null));
        given(passwordEncoder.matches("password123", "HASHED")).willReturn(true);

        assertThatThrownBy(() -> authService.login(new LoginRequest("hong", "password123")))
                .isInstanceOf(BusinessException.class)
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.LOGIN_FAILED);
    }

    @Test
    void 첫_가입자_관리자_설정이_꺼져_있으면_관리자가_없어도_ADMIN을_주지_않는다() {
        given(userMapper.existsByUserId("hong")).willReturn(false);
        given(passwordEncoder.encode("password123")).willReturn("HASHED");

        authService.signup(request);

        verify(userMapper, never()).insertUserRole("hong", AuthService.ADMIN_ROLE);
    }

    @Test
    void 첫_가입자_관리자_설정이_켜져_있고_관리자가_없으면_ADMIN도_준다() {
        AuthService local = new AuthService(userMapper, passwordEncoder, jwtProvider, clock, true);
        given(userMapper.existsByUserId("hong")).willReturn(false);
        given(passwordEncoder.encode("password123")).willReturn("HASHED");
        given(userMapper.countUsersWithRole(AuthService.ADMIN_ROLE)).willReturn(0);

        local.signup(request);

        verify(userMapper).insertUserRole("hong", AuthService.ADMIN_ROLE);
    }

    @Test
    void 비밀번호를_틀리면_실패_횟수를_기록하고_5번째에_잠금_안내를_한다() {
        given(userMapper.findAuthUser("hong")).willReturn(user("ACTIVE", AuthService.MAX_LOGIN_FAILS - 1, null));
        given(passwordEncoder.matches("wrong-pass", "HASHED")).willReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("hong", "wrong-pass")))
                .hasMessageContaining("분 동안 로그인이 제한됩니다");
        verify(userMapper).recordLoginFailure("hong", AuthService.MAX_LOGIN_FAILS, now.plusMinutes(AuthService.LOCK_MINUTES));
    }

    @Test
    void 잠금_시간_동안에는_비밀번호가_맞아도_로그인할_수_없다() {
        given(userMapper.findAuthUser("hong")).willReturn(user("ACTIVE", 0, now.plusMinutes(3)));

        assertThatThrownBy(() -> authService.login(new LoginRequest("hong", "password123")))
                .hasMessageContaining("3분 후 다시 시도");
        verify(passwordEncoder, never()).matches(anyString(), anyString());
        verify(jwtProvider, never()).createAccessToken(any());
    }

    @Test
    void 잠금_시간이_지나면_다시_로그인할_수_있다() {
        given(userMapper.findAuthUser("hong")).willReturn(user("ACTIVE", 0, now.minusMinutes(1)));
        given(passwordEncoder.matches("password123", "HASHED")).willReturn(true);
        given(userMapper.findRoles("hong")).willReturn(List.of("USER"));

        authService.login(new LoginRequest("hong", "password123"));

        verify(userMapper).updateLastLogin("hong");
    }
}
