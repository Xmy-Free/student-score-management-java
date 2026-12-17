package com.wdd.studentmanager;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wdd.studentmanager.util.Const;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.model;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.view;

/**
 * 新版界面（/redesign/**）页面路由、登录守卫与角色隔离测试。
 * 只做 GET / 登录会话操作，不修改业务数据。
 */
@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("新版界面接入（/redesign/**）")
class RedesignControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private MockHttpSession apiLogin(String username, String password, String type) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", username);
        body.put("password", password);
        body.put("type", type);
        MockHttpSession session = new MockHttpSession();
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
        return session;
    }

    @Test
    @DisplayName("登录页：匿名可访问，验证码图片可用，摘录卡来自真实成绩聚合")
    void loginPageRendersWithCaptchaAndLiveLedger() throws Exception {
        MvcResult result = mockMvc.perform(get("/redesign/login"))
                .andExpect(status().isOk())
                .andExpect(view().name("redesign/login"))
                .andExpect(content().string(containsString("id=\"captchaImg\"")))
                .andExpect(content().string(containsString("/system/checkCode")))
                .andExpect(content().string(containsString("让每一份成绩")))
                .andReturn();
        Object ledger = result.getModelAndView().getModel().get("ledger");
        assertNotNull(ledger);
        @SuppressWarnings("unchecked")
        Map<String, Object> ledgerMap = (Map<String, Object>) ledger;
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> rows = (List<Map<String, Object>>) ledgerMap.get("rows");
        assertFalse(rows.isEmpty(), "登录页摘录卡应聚合出至少一门课程");
        assertTrue(rows.size() <= 5);
        assertTrue(rows.get(0).get("name") != null && !String.valueOf(rows.get(0).get("name")).startsWith("课程 #"));
    }

    @Test
    @DisplayName("验证码登录：/system/checkCode → /system/login → 可进入 /redesign/index")
    void captchaLoginEstablishesSessionForRedesign() throws Exception {
        MockHttpSession session = new MockHttpSession();
        mockMvc.perform(get("/system/checkCode").param("w", "120").param("h", "40").session(session))
                .andExpect(status().isOk());
        Object code = session.getAttribute(Const.CODE);
        assertNotNull(code, "验证码接口应把答案写入会话");

        // 验证码错误时拒绝
        mockMvc.perform(post("/system/login")
                        .param("username", "admin").param("password", "123456")
                        .param("code", "ZZZZ").param("type", "1").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false));

        // 使用会话中的真实验证码登录成功
        mockMvc.perform(post("/system/login")
                        .param("username", "admin").param("password", "123456")
                        .param("code", String.valueOf(code)).param("type", "1").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/redesign/index").session(session))
                .andExpect(status().isOk())
                .andExpect(view().name("redesign/index"))
                .andExpect(model().attribute("active", "dashboard"))
                .andExpect(model().attribute("roleLabel", "管理员"))
                .andExpect(model().attribute("isAdmin", true))
                .andExpect(content().string(containsString("data-admin=\"true\"")));

        // 已登录再访问登录页 → 回到工作台
        mockMvc.perform(get("/redesign/login").session(session))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string("Location", "/redesign/index"));
    }

    @Test
    @DisplayName("未登录访问新版任意页面都跳转 /redesign/login，且 URL 不带 jsessionid")
    void unauthenticatedPagesRedirectToRedesignLogin() throws Exception {
        for (String path : new String[]{"/redesign", "/redesign/index", "/redesign/students", "/redesign/teachers",
                "/redesign/classes", "/redesign/courses", "/redesign/scores", "/redesign/personal"}) {
            MvcResult result = mockMvc.perform(get(path))
                    .andExpect(status().is3xxRedirection())
                    .andReturn();
            String location = result.getResponse().getHeader("Location");
            assertNotNull(location);
            assertTrue(location.endsWith("/redesign/login"), path + " 应跳转到 /redesign/login，实际: " + location);
            assertFalse(location.contains("jsessionid"), path + " 不应在 URL 中携带 jsessionid: " + location);
        }
    }

    @Test
    @DisplayName("学生角色：工作台/我的信息/我的成绩/个人中心只读，访问管理页被重定向")
    void studentSeesSelfOnlyAndIsBlockedFromStaffPages() throws Exception {
        MockHttpSession student = apiLogin("张三纷", "123456", "2");

        mockMvc.perform(get("/redesign/index").session(student))
                .andExpect(status().isOk())
                .andExpect(view().name("redesign/index"))
                .andExpect(model().attribute("isStudent", true))
                .andExpect(model().attribute("isAdmin", false))
                .andExpect(content().string(containsString("studentPanels")));

        mockMvc.perform(get("/redesign/students").session(student))
                .andExpect(status().isOk())
                .andExpect(view().name("redesign/students"))
                .andExpect(model().attribute("pageTitle", "我的信息"))
                .andExpect(model().attribute("selfName", "张三纷"))
                .andExpect(model().attribute("selfSn", "S51528202992845"))
                .andExpect(model().attribute("selfClazz", "软件一班"))
                .andExpect(content().string(containsString("我的信息")))
                .andExpect(content().string(not(containsString("id=\"btnAdd\""))))
                .andExpect(content().string(not(containsString("id=\"btnBulkDelete\""))));

        mockMvc.perform(get("/redesign/scores").session(student))
                .andExpect(status().isOk())
                .andExpect(view().name("redesign/scores"))
                .andExpect(model().attribute("pageTitle", "我的成绩"))
                .andExpect(content().string(containsString("我的成绩")))
                .andExpect(content().string(not(containsString("id=\"btnImport\""))))
                .andExpect(content().string(not(containsString("id=\"filterStudent\""))));

        for (String path : new String[]{"/redesign/teachers", "/redesign/classes", "/redesign/courses"}) {
            mockMvc.perform(get(path).session(student))
                    .andExpect(status().is3xxRedirection())
                    .andExpect(header().string("Location", "/redesign/index"));
        }

        mockMvc.perform(get("/redesign/personal").session(student))
                .andExpect(status().isOk())
                .andExpect(view().name("redesign/personal"))
                .andExpect(content().string(containsString("张三纷")))
                .andExpect(content().string(containsString("学号/工号")))
                .andExpect(content().string(containsString("软件一班")));
    }

    @Test
    @DisplayName("教师角色：可进管理页但看不到删除/批量删除入口（删除仅管理员）")
    void teacherSeesStaffPagesWithoutDeleteEntries() throws Exception {
        MockHttpSession teacher = apiLogin("陈建国", "123456", "3");

        mockMvc.perform(get("/redesign/index").session(teacher))
                .andExpect(status().isOk())
                .andExpect(model().attribute("isStaff", true))
                .andExpect(model().attribute("isAdmin", false))
                .andExpect(model().attribute("roleLabel", "教师"));

        String[] staffPages = {"/redesign/students", "/redesign/teachers", "/redesign/classes", "/redesign/courses", "/redesign/scores"};
        for (String path : staffPages) {
            mockMvc.perform(get(path).session(teacher))
                    .andExpect(status().isOk())
                    .andExpect(content().string(containsString("id=\"btnAdd\"")))
                    .andExpect(content().string(not(containsString("id=\"btnBulkDelete\""))))
                    .andExpect(content().string(not(containsString("id=\"checkAll\""))))
                    .andExpect(content().string(containsString("data-admin=\"false\"")));
        }

        mockMvc.perform(get("/redesign/personal").session(teacher))
                .andExpect(status().isOk())
                .andExpect(model().attribute("pageTitle", "个人中心"))
                .andExpect(content().string(containsString("陈建国")))
                .andExpect(content().string(containsString("所属学院")))
                .andExpect(content().string(containsString("软件学院")))
                .andExpect(content().string(containsString("职称")))
                .andExpect(content().string(containsString("学历")));
    }

    @Test
    @DisplayName("管理员：所有新版页面可访问，个人页渲染资料，静态原型仍可直接打开")
    void adminPagesRenderAndStaticPrototypeRemainsAccessible() throws Exception {
        MockHttpSession admin = apiLogin("admin", "123456", "1");

        String[][] pages = {
                {"/redesign/students", "redesign/students"},
                {"/redesign/teachers", "redesign/teachers"},
                {"/redesign/classes", "redesign/classes"},
                {"/redesign/courses", "redesign/courses"},
                {"/redesign/scores", "redesign/scores"},
                {"/redesign/personal", "redesign/personal"}
        };
        for (String[] page : pages) {
            mockMvc.perform(get(page[0]).session(admin))
                    .andExpect(status().isOk())
                    .andExpect(view().name(page[1]))
                    .andExpect(content().string(containsString("data-admin=\"true\"")));
        }
        mockMvc.perform(get("/redesign/students").session(admin))
                .andExpect(content().string(containsString("id=\"btnBulkDelete\"")))
                .andExpect(content().string(containsString("id=\"checkAll\"")));
        mockMvc.perform(get("/redesign/personal").session(admin))
                .andExpect(content().string(containsString("admin")))
                .andExpect(content().string(containsString("管理员")));

        // 阶段二的静态原型保持可访问、未被覆盖
        mockMvc.perform(get("/redesign/login.html"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("id=\"loginForm\"")));
    }

    @Test
    @DisplayName("原有页面路由保持可访问（登录页、工作台、五个列表、个人中心）")
    void legacyRoutesStillWork() throws Exception {
        mockMvc.perform(get("/system/login"))
                .andExpect(status().isOk())
                .andExpect(view().name("login"));

        MockHttpSession admin = apiLogin("admin", "123456", "1");
        String[][] legacy = {
                {"/system/index", "system/index"},
                {"/student/student_list", "student/studentList"},
                {"/teacher/teacher_list", "teacher/teacherList"},
                {"/clazz/clazz_list", "clazz/clazzList"},
                {"/course/course_list", "course/courseList"},
                {"/score/score_list", "score/scoreList"},
                {"/system/personalView", "system/personalView"}
        };
        for (String[] item : legacy) {
            mockMvc.perform(get(item[0]).session(admin))
                    .andExpect(status().isOk())
                    .andExpect(view().name(item[1]));
        }
    }
}
