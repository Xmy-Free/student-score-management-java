package com.wdd.studentmanager;

import com.wdd.studentmanager.util.Const;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 学生管理系统全自动集成测试
 * 覆盖：登录鉴权、权限拦截、各模块页面与列表接口、班级/课程/成绩的增改删闭环。
 * 已删除模块（选课管理、考勤、请假）仅校验其页面不再存在。
 */
@RunWith(SpringRunner.class)
@SpringBootTest
@AutoConfigureMockMvc
public class StudentmanagerApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    /**
     * 模拟登录，验证码直接写入 Session 后提交
     */
    private MockHttpSession login(String username, String password, String type) throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute(Const.CODE, "abcd");
        mockMvc.perform(post("/system/login")
                .param("username", username)
                .param("password", password)
                .param("code", "abcd")
                .param("type", type)
                .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
        return session;
    }

    @Test
    public void contextLoads() {
    }

    @Test
    public void loginPageLoads() throws Exception {
        mockMvc.perform(get("/system/login"))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("学生成绩管理系统")));
    }

    @Test
    public void protectedPageRedirectsWhenNotLogin() throws Exception {
        mockMvc.perform(get("/student/student_list"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/system/login"));
    }

    @Test
    public void loginFailsWhenCaptchaMissing() throws Exception {
        mockMvc.perform(post("/system/login")
                .param("username", "admin")
                .param("password", "123456")
                .param("type", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    public void loginFailsWhenPasswordWrong() throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute(Const.CODE, "abcd");
        mockMvc.perform(post("/system/login")
                .param("username", "admin")
                .param("password", "error-password")
                .param("code", "abcd")
                .param("type", "1")
                .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("用户名或密码错误"));
    }

    @Test
    public void adminLoginSuccess() throws Exception {
        MockHttpSession session = login("admin", "123456", "1");
        assertNotNull(session.getAttribute(Const.ADMIN));
    }

    @Test
    public void studentLoginSuccess() throws Exception {
        MockHttpSession session = login("张三纷", "123456", "2");
        assertNotNull(session.getAttribute(Const.STUDENT));
        // 学生只能看到自己的信息
        mockMvc.perform(get("/student/getStudentList").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1));
    }

    @Test
    public void teacherLoginSuccess() throws Exception {
        MockHttpSession session = login("张三", "123456", "3");
        assertNotNull(session.getAttribute(Const.TEACHER));
    }

    @Test
    public void mainPagesRender() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String[] pages = {
                "/system/index", "/system/personalView",
                "/student/student_list", "/teacher/teacher_list",
                "/clazz/clazz_list", "/course/course_list",
                "/score/score_list"
        };
        List<String> failures = new ArrayList<>();
        for (String page : pages) {
            try {
                int statusCode = mockMvc.perform(get(page).session(admin))
                        .andReturn().getResponse().getStatus();
                if (statusCode != 200) {
                    failures.add(page + " -> status=" + statusCode);
                }
            } catch (Exception e) {
                Throwable cause = e;
                while (cause.getCause() != null) {
                    cause = cause.getCause();
                }
                failures.add(page + " -> " + cause.getClass().getSimpleName() + ": " + cause.getMessage());
            }
        }
        assertTrue("以下页面渲染失败: " + failures, failures.isEmpty());
    }

    @Test
    public void allListApisReturnData() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/student/getStudentList").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(60)))
                .andExpect(jsonPath("$.rows").isArray());

        mockMvc.perform(post("/teacher/getTeacherList").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(12)))
                .andExpect(jsonPath("$.rows").isArray());

        mockMvc.perform(post("/clazz/getClazzList").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(8)))
                .andExpect(jsonPath("$.rows").isArray());

        mockMvc.perform(post("/course/getCourseList").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(12)))
                .andExpect(jsonPath("$.rows").isArray());

        mockMvc.perform(get("/score/getScoreList").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(180)))
                .andExpect(jsonPath("$.rows").isArray());

        // 学生 2 的已选课程列表：只读接口，返回 JSON 数组
        mockMvc.perform(get("/course/getStudentSelectedCourseList")
                .param("studentid", "2").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0]").exists());
    }

    @Test
    public void removedModulesAreGone() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String[] removedPages = {
                "/attendance/attendance_list",
                "/leave/leave_list",
                "/selectedCourse/selectedCourse_list"
        };
        for (String page : removedPages) {
            mockMvc.perform(get(page).session(admin))
                    .andExpect(status().isNotFound());
        }
    }

    @Test
    public void clazzCrudRoundTrip() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String name = "自动化测试班级" + System.currentTimeMillis();
        String newName = name + "-已修改";

        mockMvc.perform(post("/clazz/addClazz").param("name", name).param("info", "自动化测试创建")
                .param("collegeId", "1").session(admin))
                .andExpect(jsonPath("$.success").value(true));

        Integer id = jdbcTemplate.queryForObject(
                "select id from s_clazz where name = ?", Integer.class, name);
        assertNotNull(id);

        mockMvc.perform(post("/clazz/editClazz").param("id", String.valueOf(id))
                .param("name", newName).param("info", "自动化测试修改")
                .param("collegeId", "1").session(admin))
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(post("/clazz/getClazzList").param("clazzName", newName).session(admin))
                .andExpect(jsonPath("$.total").value(1));

        mockMvc.perform(post("/clazz/deleteClazz").param("ids", String.valueOf(id)).session(admin))
                .andExpect(jsonPath("$.success").value(true));

        Integer count = jdbcTemplate.queryForObject(
                "select count(*) from s_clazz where id = ?", Integer.class, id);
        assertEquals(Integer.valueOf(0), count);
    }

    @Test
    public void scoreCrudRoundTrip() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        // 先清理可能存在的成绩记录，保证用例可重复执行
        jdbcTemplate.update("delete from s_score where student_id = 10 and course_id = 12");

        mockMvc.perform(post("/score/addScore")
                .param("studentId", "10").param("courseId", "12")
                .param("score", "88").param("remark", "自动化测试")
                .session(admin))
                .andExpect(jsonPath("$.success").value(true));

        Integer id = jdbcTemplate.queryForObject(
                "select id from s_score where student_id = 10 and course_id = 12", Integer.class);
        assertNotNull(id);

        mockMvc.perform(post("/score/editScore").param("id", String.valueOf(id))
                .param("studentId", "10").param("courseId", "12")
                .param("score", "90.5").param("remark", "自动化测试修改").session(admin))
                .andExpect(jsonPath("$.success").value(true));

        Double score = jdbcTemplate.queryForObject(
                "select score from s_score where id = ?", Double.class, id);
        assertEquals(90.5, score, 0.001);

        mockMvc.perform(post("/score/deleteScore").param("id", String.valueOf(id)).session(admin))
                .andExpect(jsonPath("$.success").value(true));

        Integer count = jdbcTemplate.queryForObject(
                "select count(*) from s_score where id = ?", Integer.class, id);
        assertEquals(Integer.valueOf(0), count);
    }

    @Test
    public void courseCrudRoundTrip() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String name = "自动化测试课程" + System.currentTimeMillis();

        mockMvc.perform(post("/course/addCourse")
                .param("name", name).param("teacherId", "9")
                .param("courseDate", "周一上午8点").param("maxNum", "50").param("info", "测试")
                .session(admin))
                .andExpect(jsonPath("$.success").value(true));

        Integer id = jdbcTemplate.queryForObject(
                "select id from s_course where name = ?", Integer.class, name);
        assertNotNull(id);

        mockMvc.perform(post("/course/editCourse").param("id", String.valueOf(id))
                .param("name", name + "-已修改").param("teacherId", "9")
                .param("courseDate", "周一上午10点").param("maxNum", "60").param("info", "测试修改")
                .session(admin))
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(post("/course/getCourseList").param("name", name + "-已修改").session(admin))
                .andExpect(jsonPath("$.total").value(1));

        mockMvc.perform(post("/course/deleteCourse").param("ids[0]", String.valueOf(id)).session(admin))
                .andExpect(jsonPath("$.success").value(true));

        Integer count = jdbcTemplate.queryForObject(
                "select count(*) from s_course where id = ?", Integer.class, id);
        assertEquals(Integer.valueOf(0), count);
    }

    @Test
    public void logoutInvalidatesSession() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        mockMvc.perform(get("/system/logout").session(admin))
                .andExpect(status().isOk());
        mockMvc.perform(get("/student/student_list").session(admin))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/system/login"));
    }
}
