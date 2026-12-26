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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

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

    @InjectMocks
    AuthService authService;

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
        given(userMapper.findAuthUser("hong")).willReturn(new AuthUser("hong", "HASHED", "홍길동", "ACTIVE"));
        given(passwordEncoder.matches("password123", "HASHED")).willReturn(true);
        given(userMapper.findRoles("hong")).willReturn(List.of("USER"));
        given(jwtProvider.createAccessToken(new LoginUser("hong", "홍길동", List.of("USER")))).willReturn("TOKEN");

        LoginResponse response = authService.login(new LoginRequest("hong", "password123"));

        assertThat(response).isEqualTo(new LoginResponse("TOKEN", "hong", "홍길동", List.of("USER")));
        verify(userMapper).updateLastLogin("hong");
    }

    @Test
    void 비밀번호가_틀리면_LOGIN_FAILED() {
        given(userMapper.findAuthUser("hong")).willReturn(new AuthUser("hong", "HASHED", "홍길동", "ACTIVE"));
        given(passwordEncoder.matches("wrong-pass", "HASHED")).willReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("hong", "wrong-pass")))
                .isInstanceOf(BusinessException.class)
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.LOGIN_FAILED);
        verify(jwtProvider, never()).createAccessToken(any());
    }

    @Test
    void 잠긴_계정은_로그인할_수_없다() {
        given(userMapper.findAuthUser("hong")).willReturn(new AuthUser("hong", "HASHED", "홍길동", "LOCKED"));
        given(passwordEncoder.matches("password123", "HASHED")).willReturn(true);

        assertThatThrownBy(() -> authService.login(new LoginRequest("hong", "password123")))
                .isInstanceOf(BusinessException.class)
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.LOGIN_FAILED);
    }
}
