package com.wdd.studentmanager.common;

import com.wdd.studentmanager.domain.Admin;
import com.wdd.studentmanager.domain.Student;
import com.wdd.studentmanager.domain.Teacher;
import com.wdd.studentmanager.util.Const;

import jakarta.servlet.http.HttpSession;

/**
 * 从 session 中读取当前登录用户信息。
 */
public final class CurrentUser {

    private CurrentUser() {
    }

    /**
     * 当前登录角色："1" 管理员、"2" 学生、"3" 教师；未登录返回 null。
     */
    public static String getRole(HttpSession session) {
        if (session == null) {
            return null;
        }
        Object userType = session.getAttribute(Const.USERTYPE);
        return userType == null ? null : userType.toString();
    }

    /**
     * 当前登录用户 id，统一为 Long；未登录返回 null。
     */
    public static Long getId(HttpSession session) {
        if (session == null) {
            return null;
        }
        Object admin = session.getAttribute(Const.ADMIN);
        if (admin instanceof Admin) {
            return ((Admin) admin).getId();
        }
        Object student = session.getAttribute(Const.STUDENT);
        if (student instanceof Student) {
            return (long) ((Student) student).getId();
        }
        Object teacher = session.getAttribute(Const.TEACHER);
        if (teacher instanceof Teacher) {
            return (long) ((Teacher) teacher).getId();
        }
        return null;
    }

    /**
     * 当前登录用户名；未登录返回 null。
     */
    public static String getUsername(HttpSession session) {
        if (session == null) {
            return null;
        }
        Object admin = session.getAttribute(Const.ADMIN);
        if (admin instanceof Admin) {
            return ((Admin) admin).getUsername();
        }
        Object student = session.getAttribute(Const.STUDENT);
        if (student instanceof Student) {
            return ((Student) student).getUsername();
        }
        Object teacher = session.getAttribute(Const.TEACHER);
        if (teacher instanceof Teacher) {
            return ((Teacher) teacher).getUsername();
        }
        return null;
    }
}
