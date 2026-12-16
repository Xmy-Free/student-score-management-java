package com.wdd.studentmanager.api.auth.service;

import com.wdd.studentmanager.api.auth.dto.LoginRequest;
import com.wdd.studentmanager.api.auth.vo.LoginVO;

import jakarta.servlet.http.HttpSession;

/**
 * 登录认证服务。
 */
public interface AuthService {

    LoginVO login(LoginRequest req, HttpSession session);

    LoginVO me(HttpSession session);

    void logout(HttpSession session);
}
