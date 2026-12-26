package com.minierp.domain.auth;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.JwtProvider;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.auth.dto.AuthUser;
import com.minierp.domain.auth.dto.LoginRequest;
import com.minierp.domain.auth.dto.LoginResponse;
import com.minierp.domain.auth.dto.MeResponse;
import com.minierp.domain.auth.dto.SignupRequest;
import com.minierp.domain.auth.dto.SignupResponse;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class AuthService {

    static final String DEFAULT_ROLE = "USER";
    static final String ADMIN_ROLE = "ADMIN";
    private static final String ACTIVE = "ACTIVE";

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;

    public AuthService(UserMapper userMapper, PasswordEncoder passwordEncoder, JwtProvider jwtProvider) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtProvider = jwtProvider;
    }

    /** 관리자가 한 명도 없으면 첫 가입자에게 ADMIN도 준다(초기 설치용, 평문 비밀번호를 시드 SQL에 두지 않기 위해). */
    @Transactional
    public SignupResponse signup(SignupRequest request) {
        if (userMapper.existsByUserId(request.userId())) {
            throw new BusinessException(ErrorCode.DUPLICATED, "이미 사용 중인 아이디입니다.");
        }
        String hash = passwordEncoder.encode(request.password());
        try {
            userMapper.insertUser(request.userId(), hash, request.userName(), request.email());
        } catch (DuplicateKeyException e) {
            // 중복 확인과 INSERT 사이에 같은 아이디가 먼저 들어온 경우
            throw new BusinessException(ErrorCode.DUPLICATED, "이미 사용 중인 아이디입니다.");
        }
        userMapper.insertUserRole(request.userId(), DEFAULT_ROLE);
        if (userMapper.countUsersWithRole(ADMIN_ROLE) == 0) {
            userMapper.insertUserRole(request.userId(), ADMIN_ROLE);
        }
        return new SignupResponse(request.userId(), request.userName());
    }

    @Transactional
    public LoginResponse login(LoginRequest request) {
        AuthUser user = userMapper.findAuthUser(request.userId());
        // 아이디가 없는 경우와 비밀번호가 틀린 경우를 같은 메시지로 응답해 계정 존재 여부를 드러내지 않는다.
        if (user == null || !passwordEncoder.matches(request.password(), user.password())) {
            throw new BusinessException(ErrorCode.LOGIN_FAILED);
        }
        if (!ACTIVE.equals(user.status())) {
            throw new BusinessException(ErrorCode.LOGIN_FAILED, "로그인할 수 없는 계정입니다.");
        }
        List<String> roles = userMapper.findRoles(user.userId());
        userMapper.updateLastLogin(user.userId());
        String token = jwtProvider.createAccessToken(new LoginUser(user.userId(), user.userName(), roles));
        return new LoginResponse(token, user.userId(), user.userName(), roles);
    }

    public MeResponse me(String userId) {
        MeResponse me = userMapper.findMe(userId);
        if (me == null) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        return me.withRoles(userMapper.findRoles(userId));
    }
}
