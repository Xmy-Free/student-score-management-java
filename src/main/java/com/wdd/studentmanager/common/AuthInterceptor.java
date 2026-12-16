package com.wdd.studentmanager.common;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wdd.studentmanager.util.Const;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;

/**
 * REST 接口登录与角色拦截器，直接输出 JSON，避免返回 HTML 错误页。
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final ObjectMapper objectMapper;

    public AuthInterceptor(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws IOException {
        HttpSession session = request.getSession(false);

        if (!isLoggedIn(session)) {
            writeError(response, ErrorCode.UNAUTHORIZED.getCode(), ErrorCode.UNAUTHORIZED.getMessage());
            return false;
        }

        RequireRole requireRole = resolveRequireRole(handler);
        if (requireRole != null && !hasPermission(requireRole, CurrentUser.getRole(session))) {
            writeError(response, ErrorCode.FORBIDDEN.getCode(), ErrorCode.FORBIDDEN.getMessage());
            return false;
        }
        return true;
    }

    private boolean isLoggedIn(HttpSession session) {
        if (session == null) {
            return false;
        }
        String role = CurrentUser.getRole(session);
        if (role == null) {
            return false;
        }
        switch (role) {
            case "1":
                return session.getAttribute(Const.ADMIN) != null;
            case "2":
                return session.getAttribute(Const.STUDENT) != null;
            case "3":
                return session.getAttribute(Const.TEACHER) != null;
            default:
                return false;
        }
    }

    private RequireRole resolveRequireRole(Object handler) {
        if (!(handler instanceof HandlerMethod)) {
            return null;
        }
        HandlerMethod handlerMethod = (HandlerMethod) handler;
        RequireRole methodAnnotation = handlerMethod.getMethodAnnotation(RequireRole.class);
        if (methodAnnotation != null) {
            return methodAnnotation;
        }
        return handlerMethod.getBeanType().getAnnotation(RequireRole.class);
    }

    private boolean hasPermission(RequireRole requireRole, String role) {
        if (role == null) {
            return false;
        }
        for (String allowed : requireRole.value()) {
            if (allowed.equals(role)) {
                return true;
            }
        }
        return false;
    }

    private void writeError(HttpServletResponse response, int code, String message) throws IOException {
        response.setStatus(code);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");
        objectMapper.writeValue(response.getWriter(), ApiResponse.error(code, message));
    }
}
