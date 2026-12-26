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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AuthService {

    static final String DEFAULT_ROLE = "USER";
    static final String ADMIN_ROLE = "ADMIN";
    private static final String ACTIVE = "ACTIVE";
    static final int MAX_LOGIN_FAILS = 5;
    static final int LOCK_MINUTES = 10;

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;
    private final Clock clock;
    private final boolean firstUserAdmin;

    public AuthService(UserMapper userMapper, PasswordEncoder passwordEncoder, JwtProvider jwtProvider, Clock clock,
                       @Value("${app.auth.first-user-admin:false}") boolean firstUserAdmin) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtProvider = jwtProvider;
        this.clock = clock;
        this.firstUserAdmin = firstUserAdmin;
    }

    /**
     * 로컬 초기 설치에서만(FIRST_USER_ADMIN=true) 관리자가 없을 때 첫 가입자에게 ADMIN을 준다.
     * 공개 배포에서 켜 두면 아무나 먼저 가입해 관리자가 될 수 있으므로 기본값은 꺼 두고, 배포 시에는 scripts/grant_admin.sql로 지정한다.
     */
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
        if (firstUserAdmin && userMapper.countUsersWithRole(ADMIN_ROLE) == 0) {
            userMapper.insertUserRole(request.userId(), ADMIN_ROLE);
        }
        return new SignupResponse(request.userId(), request.userName());
    }

    /** 실패 횟수 기록은 예외를 던진 뒤에도 남아야 하므로 BusinessException으로는 롤백하지 않는다. */
    @Transactional(noRollbackFor = BusinessException.class)
    public LoginResponse login(LoginRequest request) {
        AuthUser user = userMapper.findAuthUser(request.userId());
        // 아이디가 없는 경우와 비밀번호가 틀린 경우를 같은 메시지로 응답해 계정 존재 여부를 드러내지 않는다.
        if (user == null) {
            throw new BusinessException(ErrorCode.LOGIN_FAILED);
        }
        LocalDateTime now = LocalDateTime.now(clock);
        // 잠긴 동안에는 비밀번호가 맞아도 막는다(무작위 대입 차단).
        if (user.lockedUntil() != null && user.lockedUntil().isAfter(now)) {
            long minutes = Math.max(1, (Duration.between(now, user.lockedUntil()).toSeconds() + 59) / 60); // 올림
            throw new BusinessException(ErrorCode.LOGIN_FAILED,
                    "로그인 시도가 너무 많아 잠시 잠겼습니다. " + minutes + "분 후 다시 시도해 주세요.");
        }
        if (!passwordEncoder.matches(request.password(), user.password())) {
            userMapper.recordLoginFailure(user.userId(), MAX_LOGIN_FAILS, now.plusMinutes(LOCK_MINUTES));
            if (user.loginFailCount() + 1 >= MAX_LOGIN_FAILS) {
                throw new BusinessException(ErrorCode.LOGIN_FAILED,
                        "비밀번호를 " + MAX_LOGIN_FAILS + "회 틀려 " + LOCK_MINUTES + "분 동안 로그인이 제한됩니다.");
            }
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
