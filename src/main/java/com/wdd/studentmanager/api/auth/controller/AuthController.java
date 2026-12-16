package com.wdd.studentmanager.api.auth.controller;

import com.wdd.studentmanager.api.auth.dto.LoginRequest;
import com.wdd.studentmanager.api.auth.service.AuthService;
import com.wdd.studentmanager.api.auth.vo.LoginVO;
import com.wdd.studentmanager.common.ApiResponse;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 登录认证接口。
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<LoginVO> login(@Valid @RequestBody LoginRequest request, HttpSession session) {
        return ApiResponse.success(authService.login(request, session));
    }

    @GetMapping("/me")
    public ApiResponse<LoginVO> me(HttpSession session) {
        return ApiResponse.success(authService.me(session));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpSession session) {
        authService.logout(session);
        return ResponseEntity.noContent().build();
    }
}
