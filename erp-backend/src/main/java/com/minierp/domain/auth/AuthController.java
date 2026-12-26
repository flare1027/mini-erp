package com.minierp.domain.auth;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.auth.dto.LoginRequest;
import com.minierp.domain.auth.dto.LoginResponse;
import com.minierp.domain.auth.dto.MeResponse;
import com.minierp.domain.auth.dto.SignupRequest;
import com.minierp.domain.auth.dto.SignupResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    public ApiResponse<SignupResponse> signup(@Valid @RequestBody SignupRequest request) {
        return ApiResponse.ok(authService.signup(request));
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ApiResponse<MeResponse> me() {
        return ApiResponse.ok(authService.me(CurrentUser.get().userId()));
    }
}
