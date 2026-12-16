package com.wdd.studentmanager.interceptors;

import com.wdd.studentmanager.domain.Student;
import com.wdd.studentmanager.util.Const;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.util.Set;

/**
 * 传统页面写接口的角色校验，避免学生绕过菜单直接调用管理接口。
 */
public class LegacyAuthInterceptor implements HandlerInterceptor {

    private static final Set<String> STAFF_WRITE_PATHS = Set.of(
            "/student/addStudent", "/student/editStudent", "/student/deleteStudent",
            "/teacher/addTeacher", "/teacher/editTeacher", "/teacher/deleteTeacher",
            "/clazz/addClazz", "/clazz/editClazz", "/clazz/deleteClazz",
            "/course/addCourse", "/course/editCourse", "/course/deleteCourse",
            "/score/addScore", "/score/editScore", "/score/deleteScore", "/score/importScore"
    );

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws IOException {
        String uri = request.getRequestURI();
        if (!STAFF_WRITE_PATHS.contains(uri)) {
            return true;
        }

        String userType = (String) request.getSession().getAttribute(Const.USERTYPE);
        if ("1".equals(userType) || "3".equals(userType)) {
            return true;
        }

        // 学生只允许修改自己的资料
        if ("2".equals(userType) && "/student/editStudent".equals(uri)) {
            Student student = (Student) request.getSession().getAttribute(Const.STUDENT);
            String id = request.getParameter("id");
            if (student != null && !StringUtils.isEmpty(id) && String.valueOf(student.getId()).equals(id)) {
                return true;
            }
        }

        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"success\":false,\"message\":\"无权限执行该操作\",\"imgurl\":null,\"type\":null}");
        return false;
    }
}
