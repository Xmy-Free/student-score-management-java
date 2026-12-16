package com.wdd.studentmanager.api.auth.service.impl;

import com.wdd.studentmanager.api.auth.dto.LoginRequest;
import com.wdd.studentmanager.api.auth.service.AuthService;
import com.wdd.studentmanager.api.auth.vo.LoginVO;
import com.wdd.studentmanager.common.BusinessException;
import com.wdd.studentmanager.common.CurrentUser;
import com.wdd.studentmanager.common.ErrorCode;
import com.wdd.studentmanager.domain.Admin;
import com.wdd.studentmanager.domain.Student;
import com.wdd.studentmanager.domain.Teacher;
import com.wdd.studentmanager.service.AdminService;
import com.wdd.studentmanager.service.StudentService;
import com.wdd.studentmanager.service.TeacherService;
import com.wdd.studentmanager.util.Const;

import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;

/**
 * 登录认证服务实现，复用 legacy 的 Admin/Student/Teacher Service 校验账号密码。
 */
@Service
public class AuthServiceImpl implements AuthService {

    private final AdminService adminService;
    private final StudentService studentService;
    private final TeacherService teacherService;

    public AuthServiceImpl(AdminService adminService, StudentService studentService, TeacherService teacherService) {
        this.adminService = adminService;
        this.studentService = studentService;
        this.teacherService = teacherService;
    }

    @Override
    public LoginVO login(LoginRequest req, HttpSession session) {
        String type = req.getType();
        if (type == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "用户类型不能为空");
        }
        switch (type) {
            case "1": {
                Admin admin = new Admin();
                admin.setUsername(req.getUsername());
                admin.setPassword(req.getPassword());
                Admin found = adminService.findByAdmin(admin);
                if (found == null) {
                    throw new BusinessException(ErrorCode.UNAUTHORIZED, "用户名或密码错误");
                }
                session.setAttribute(Const.ADMIN, found);
                session.setAttribute(Const.USERTYPE, "1");
                return new LoginVO(found.getId(), found.getUsername(), "1", roleName("1"));
            }
            case "2": {
                Student student = new Student();
                student.setUsername(req.getUsername());
                student.setPassword(req.getPassword());
                Student found = studentService.findByStudent(student);
                if (found == null) {
                    throw new BusinessException(ErrorCode.UNAUTHORIZED, "用户名或密码错误");
                }
                session.setAttribute(Const.STUDENT, found);
                session.setAttribute(Const.USERTYPE, "2");
                return new LoginVO((long) found.getId(), found.getUsername(), "2", roleName("2"));
            }
            case "3": {
                Teacher teacher = new Teacher();
                teacher.setUsername(req.getUsername());
                teacher.setPassword(req.getPassword());
                Teacher found = teacherService.findByTeacher(teacher);
                if (found == null) {
                    throw new BusinessException(ErrorCode.UNAUTHORIZED, "用户名或密码错误");
                }
                session.setAttribute(Const.TEACHER, found);
                session.setAttribute(Const.USERTYPE, "3");
                return new LoginVO((long) found.getId(), found.getUsername(), "3", roleName("3"));
            }
            default:
                throw new BusinessException(ErrorCode.BAD_REQUEST, "不支持的用户类型");
        }
    }

    @Override
    public LoginVO me(HttpSession session) {
        String role = CurrentUser.getRole(session);
        Long id = CurrentUser.getId(session);
        String username = CurrentUser.getUsername(session);
        if (role == null || id == null) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        return new LoginVO(id, username, role, roleName(role));
    }

    @Override
    public void logout(HttpSession session) {
        session.invalidate();
    }

    private String roleName(String role) {
        switch (role) {
            case "1":
                return "管理员";
            case "2":
                return "学生";
            case "3":
                return "教师";
            default:
                return "";
        }
    }
}
