package com.wdd.studentmanager.controller;

import com.wdd.studentmanager.api.score.service.ScoreApiService;
import com.wdd.studentmanager.api.score.vo.ScoreVO;
import com.wdd.studentmanager.api.student.service.StudentApiService;
import com.wdd.studentmanager.api.student.vo.StudentVO;
import com.wdd.studentmanager.api.teacher.service.TeacherApiService;
import com.wdd.studentmanager.api.teacher.vo.TeacherVO;
import com.wdd.studentmanager.common.CurrentUser;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.domain.Student;
import com.wdd.studentmanager.domain.Teacher;
import com.wdd.studentmanager.util.Const;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 新版界面（/redesign/**）页面路由与守卫。
 *
 * <p>只负责页面渲染、登录与角色守卫、壳层模型、个人页资料与登录页摘录卡聚合；
 * 数据增删改查全部复用现有 /api/** REST 接口与既有 /system、/score 接口，
 * 不改动原有 Controller 与 API。</p>
 */
@Controller
@RequestMapping("/redesign")
public class RedesignController {

    private static final Logger log = LoggerFactory.getLogger(RedesignController.class);

    private final ScoreApiService scoreApiService;
    private final StudentApiService studentApiService;
    private final TeacherApiService teacherApiService;

    public RedesignController(ScoreApiService scoreApiService,
                              StudentApiService studentApiService,
                              TeacherApiService teacherApiService) {
        this.scoreApiService = scoreApiService;
        this.studentApiService = studentApiService;
        this.teacherApiService = teacherApiService;
    }

    /* ==================== 页面路由 ==================== */

    @GetMapping("/login")
    public String login(HttpSession session, Model model, HttpServletResponse response) {
        if (requireLogin(session) != null) {
            return redirect(response, "/redesign/index");
        }
        model.addAttribute("ledger", buildLedgerPreview());
        return "redesign/login";
    }

    @GetMapping({"", "/", "/index"})
    public String index(HttpSession session, Model model, HttpServletResponse response) {
        String role = requireLogin(session);
        if (role == null) {
            return redirect(response, "/redesign/login");
        }
        boolean student = isStudent(role);
        fillShell(model, session, "dashboard", "工作台", student ? "你的成绩数据一览" : "教学运行数据一览");
        return "redesign/index";
    }

    @GetMapping("/personal")
    public String personal(HttpSession session, Model model, HttpServletResponse response) {
        String role = requireLogin(session);
        if (role == null) {
            return redirect(response, "/redesign/login");
        }
        fillShell(model, session, "personal", "个人中心", "账户信息与安全设置");

        String userName = CurrentUser.getUsername(session);
        if (userName == null) {
            userName = "";
        }
        List<Map<String, String>> items = new ArrayList<>();
        items.add(infoItem("用户名", userName));
        items.add(infoItem("角色", roleLabel(role)));
        String sn = "";
        if ("2".equals(role)) {
            Student student = (Student) session.getAttribute(Const.STUDENT);
            if (student != null) {
                StudentVO vo = null;
                try {
                    vo = studentApiService.getById(student.getId());
                } catch (RuntimeException ex) {
                    log.warn("读取学生资料失败 id={}: {}", student.getId(), ex.getMessage());
                }
                if (vo != null) {
                    sn = safe(vo.getSn());
                    items.add(infoItem("学号/工号", sn));
                    items.add(infoItem("性别", vo.getSex()));
                    items.add(infoItem("电话", vo.getMobile()));
                    items.add(infoItem("QQ", vo.getQq()));
                    items.add(infoItem("所属班级", safe(vo.getClazzName())));
                } else {
                    sn = safe(student.getSn());
                    items.add(infoItem("学号/工号", sn));
                    items.add(infoItem("性别", student.getSex()));
                    items.add(infoItem("电话", student.getMobile()));
                    items.add(infoItem("QQ", student.getQq()));
                    items.add(infoItem("所属班级", ""));
                }
            }
        } else if ("3".equals(role)) {
            Teacher teacher = (Teacher) session.getAttribute(Const.TEACHER);
            if (teacher != null) {
                TeacherVO vo = null;
                try {
                    vo = teacherApiService.detail(teacher.getId());
                } catch (RuntimeException ex) {
                    log.warn("读取教师资料失败 id={}: {}", teacher.getId(), ex.getMessage());
                }
                if (vo != null) {
                    sn = safe(vo.getSn());
                    items.add(infoItem("学号/工号", sn));
                    items.add(infoItem("性别", vo.getSex()));
                    items.add(infoItem("电话", vo.getMobile()));
                    items.add(infoItem("QQ", vo.getQq()));
                    items.add(infoItem("所属学院", safe(vo.getCollegeName())));
                    items.add(infoItem("职称", safe(vo.getTitle())));
                    items.add(infoItem("学历", safe(vo.getEducation())));
                    items.add(infoItem("班主任班级", safe(vo.getHeadClazzName())));
                } else {
                    sn = safe(teacher.getSn());
                    items.add(infoItem("学号/工号", sn));
                    items.add(infoItem("性别", teacher.getSex()));
                    items.add(infoItem("电话", teacher.getMobile()));
                    items.add(infoItem("QQ", teacher.getQq()));
                    items.add(infoItem("所属学院", ""));
                    items.add(infoItem("职称", ""));
                    items.add(infoItem("学历", ""));
                    items.add(infoItem("班主任班级", ""));
                }
            }
        }
        model.addAttribute("profileItems", items);
        model.addAttribute("profileSn", sn == null ? "" : sn);
        model.addAttribute("snPrefix", "2".equals(role) ? "学号" : "工号");
        return "redesign/personal";
    }

    @GetMapping("/students")
    public String students(HttpSession session, Model model, HttpServletResponse response) {
        String role = requireLogin(session);
        if (role == null) {
            return redirect(response, "/redesign/login");
        }
        if (isStudent(role)) {
            fillShell(model, session, "students", "我的信息", "查看我的学籍与联系方式");
            Student student = (Student) session.getAttribute(Const.STUDENT);
            String sn = "";
            String name = "";
            String mobile = "";
            String qq = "";
            String clazz = "";
            if (student != null) {
                StudentVO vo = null;
                try {
                    vo = studentApiService.getById(student.getId());
                } catch (RuntimeException ex) {
                    log.warn("读取学生学籍信息失败 id={}: {}", student.getId(), ex.getMessage());
                }
                if (vo != null) {
                    sn = safe(vo.getSn());
                    name = safe(vo.getUsername());
                    mobile = safe(vo.getMobile());
                    qq = safe(vo.getQq());
                    clazz = safe(vo.getClazzName());
                } else {
                    sn = safe(student.getSn());
                    name = safe(student.getUsername());
                    mobile = safe(student.getMobile());
                    qq = safe(student.getQq());
                }
            }
            model.addAttribute("selfSn", sn);
            model.addAttribute("selfName", name);
            model.addAttribute("selfMobile", mobile);
            model.addAttribute("selfQq", qq);
            model.addAttribute("selfClazz", clazz);
        } else {
            fillShell(model, session, "students", "学生管理", "学生档案、班级归属与联系方式");
        }
        return "redesign/students";
    }

    @GetMapping("/teachers")
    public String teachers(HttpSession session, Model model, HttpServletResponse response) {
        String role = requireLogin(session);
        if (role == null) {
            return redirect(response, "/redesign/login");
        }
        if (isStudent(role)) {
            return redirect(response, "/redesign/index");
        }
        fillShell(model, session, "teachers", "教师管理", "维护教师档案、学院归属、职称学历与班主任班级");
        return "redesign/teachers";
    }

    @GetMapping("/classes")
    public String classes(HttpSession session, Model model, HttpServletResponse response) {
        String role = requireLogin(session);
        if (role == null) {
            return redirect(response, "/redesign/login");
        }
        if (isStudent(role)) {
            return redirect(response, "/redesign/index");
        }
        fillShell(model, session, "classes", "班级管理", "维护班级基础信息、所属学院与班主任");
        return "redesign/classes";
    }

    @GetMapping("/courses")
    public String courses(HttpSession session, Model model, HttpServletResponse response) {
        String role = requireLogin(session);
        if (role == null) {
            return redirect(response, "/redesign/login");
        }
        if (isStudent(role)) {
            return redirect(response, "/redesign/index");
        }
        fillShell(model, session, "courses", "课程管理", "课程设置、授课教师与选课容量");
        return "redesign/courses";
    }

    @GetMapping("/scores")
    public String scores(HttpSession session, Model model, HttpServletResponse response) {
        String role = requireLogin(session);
        if (role == null) {
            return redirect(response, "/redesign/login");
        }
        if (isStudent(role)) {
            fillShell(model, session, "scores", "我的成绩", "查看我的课程成绩与备注");
        } else {
            fillShell(model, session, "scores", "成绩管理", "成绩录入、修改与导出");
        }
        return "redesign/scores";
    }

    /* ==================== 壳层与守卫 ==================== */

    /**
     * 直接 sendRedirect（不做 URL 重写），避免首次跳转把 ;jsessionid 暴露在地址栏。
     * 应用部署在根上下文（application.yml 未配置 context-path）。
     */
    private String redirect(HttpServletResponse response, String path) {
        try {
            response.sendRedirect(path);
        } catch (IOException ex) {
            throw new IllegalStateException("重定向失败: " + path, ex);
        }
        return null;
    }

    /**
     * 校验登录会话是否完整（角色存在且对应会话对象存在），返回角色 "1"/"2"/"3" 或 null。
     */
    private String requireLogin(HttpSession session) {
        if (session == null) {
            return null;
        }
        String role = CurrentUser.getRole(session);
        if (role == null) {
            return null;
        }
        switch (role) {
            case "1":
                return session.getAttribute(Const.ADMIN) != null ? role : null;
            case "2":
                return session.getAttribute(Const.STUDENT) != null ? role : null;
            case "3":
                return session.getAttribute(Const.TEACHER) != null ? role : null;
            default:
                return null;
        }
    }

    private boolean isStudent(String role) {
        return "2".equals(role);
    }

    private String roleLabel(String role) {
        switch (role) {
            case "1":
                return "管理员";
            case "2":
                return "学生";
            case "3":
                return "教师";
            default:
                return "访客";
        }
    }

    private void fillShell(Model model, HttpSession session, String active, String title, String subtitle) {
        String role = CurrentUser.getRole(session);
        String userName = CurrentUser.getUsername(session);
        if (userName == null || userName.isEmpty()) {
            userName = "访客";
        }
        model.addAttribute("active", active);
        model.addAttribute("pageTitle", title);
        model.addAttribute("pageSubtitle", subtitle);
        model.addAttribute("role", role == null ? "" : role);
        model.addAttribute("roleLabel", roleLabel(role));
        model.addAttribute("userName", userName);
        model.addAttribute("userInitial", userName.substring(0, 1));
        model.addAttribute("isStudent", "2".equals(role));
        model.addAttribute("isAdmin", "1".equals(role));
        model.addAttribute("isStaff", !"2".equals(role));
    }

    /* ==================== 登录页摘录卡：真实成绩聚合 ==================== */

    private Map<String, Object> buildLedgerPreview() {
        Map<String, Object> ledger = new LinkedHashMap<>();
        ledger.put("avg", "—");
        ledger.put("pass", "—");
        ledger.put("max", "—");
        List<Map<String, Object>> rows = new ArrayList<>();
        ledger.put("rows", rows);

        List<ScoreVO> scores = new ArrayList<>();
        try {
            int page = 1;
            int pages;
            do {
                PageResult<ScoreVO> result = scoreApiService.page(page, 100, null, null);
                if (result == null) {
                    break;
                }
                if (result.getRecords() != null) {
                    scores.addAll(result.getRecords());
                }
                pages = result.getPages();
                page++;
            } while (page <= pages && page <= 20);
        } catch (RuntimeException ex) {
            log.warn("登录页成绩摘录聚合失败，使用占位数值: {}", ex.getMessage());
            return ledger;
        }
        if (scores.isEmpty()) {
            return ledger;
        }

        double sum = 0;
        double max = Double.NEGATIVE_INFINITY;
        int pass = 0;
        Map<Integer, double[]> groups = new LinkedHashMap<>();
        Map<Integer, String> names = new HashMap<>();
        for (ScoreVO score : scores) {
            double value = score.getScore() == null ? 0 : score.getScore().doubleValue();
            sum += value;
            if (value > max) {
                max = value;
            }
            if (value >= 60) {
                pass++;
            }
            Integer courseId = score.getCourseId();
            if (courseId != null) {
                double[] group = groups.computeIfAbsent(courseId, key -> new double[]{0, 0});
                group[0] += value;
                group[1] += 1;
                if (score.getCourseName() != null) {
                    names.put(courseId, score.getCourseName());
                }
            }
        }

        ledger.put("avg", String.format("%.1f", sum / scores.size()));
        ledger.put("pass", String.format("%.1f%%", pass * 100.0 / scores.size()));
        ledger.put("max", String.format("%.1f", max));

        List<Map<String, Object>> ranked = new ArrayList<>();
        for (Map.Entry<Integer, double[]> entry : groups.entrySet()) {
            double[] group = entry.getValue();
            if (group[1] <= 0) {
                continue;
            }
            double avg = group[0] / group[1];
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name", names.getOrDefault(entry.getKey(), "课程 #" + entry.getKey()));
            row.put("avg", String.format("%.1f", avg));
            row.put("pct", Math.round(Math.max(4, Math.min(100, avg))));
            row.put("level", avg >= 90 ? "优秀" : (avg >= 60 ? "合格" : "不及格"));
            row.put("sort", avg);
            ranked.add(row);
        }
        ranked.sort(Comparator.comparingDouble((Map<String, Object> row) -> (Double) row.get("sort")).reversed());
        for (int i = 0; i < Math.min(5, ranked.size()); i++) {
            Map<String, Object> row = ranked.get(i);
            row.remove("sort");
            rows.add(row);
        }
        return ledger;
    }

    /* ==================== 小工具 ==================== */

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }

    private Map<String, String> infoItem(String label, String value) {
        Map<String, String> item = new LinkedHashMap<>();
        item.put("label", label);
        item.put("value", value == null ? "" : value.trim());
        return item;
    }
}
