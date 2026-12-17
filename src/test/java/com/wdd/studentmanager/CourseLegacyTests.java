package com.wdd.studentmanager;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 旧版课程页面接口回归：教师筛选精确匹配、空选课列表、
 * 批量删除级联清理与课程详情缓存失效。
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("课程管理页面接口回归")
class CourseLegacyTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    @DisplayName("教师筛选按 teacher_id 精确匹配，不再误匹配 10/11/18 等编号")
    void teacherFilterUsesExactMatch() throws Exception {
        MockHttpSession admin = loginAdmin();

        // 不存在 id=1 的教师；旧 LIKE 实现会把 10/11/18... 的课程全部返回
        mockMvc.perform(post("/course/getCourseList").param("teacherid", "1").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.rows", hasSize(0)));

        mockMvc.perform(post("/course/getCourseList").param("teacherid", "9").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.rows[*].teacherId", everyItem(is(9))));
    }

    @Test
    @DisplayName("学生没有选课时旧版已选课程接口返回空数组而非 SQL 异常")
    void emptySelectedCourseListReturnsEmptyArray() throws Exception {
        MockHttpSession admin = loginAdmin();
        Integer studentId = jdbcTemplate.queryForObject(
                "SELECT s.id FROM s_student s WHERE NOT EXISTS "
                        + "(SELECT 1 FROM s_selected_course sc WHERE sc.student_id = s.id) "
                        + "ORDER BY s.id LIMIT 1",
                Integer.class);
        assertNotNull(studentId);

        mockMvc.perform(get("/course/getStudentSelectedCourseList")
                        .param("studentid", String.valueOf(studentId)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("旧版编辑课程后课程详情缓存失效")
    void legacyEditCourseEvictsDetailCache() throws Exception {
        MockHttpSession admin = loginAdmin();
        String name = "旧版缓存课" + System.nanoTime();
        int id = createCourseViaApi(admin, name);

        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value(name));

        String newName = name + "改";
        mockMvc.perform(post("/course/editCourse")
                        .param("id", String.valueOf(id))
                        .param("name", newName)
                        .param("teacherId", "9")
                        .param("courseDate", "周五 5-6 节")
                        .param("maxNum", "60")
                        .param("info", "旧版页面修改")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value(newName));
    }

    @Test
    @DisplayName("旧版批量删除课程级联清理成绩/选课/考勤并失效详情缓存")
    void legacyDeleteCourseCascadesAndEvictsCache() throws Exception {
        MockHttpSession admin = loginAdmin();
        String name = "旧版级联删课" + System.nanoTime();
        int id = createCourseViaApi(admin, name);
        int studentId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_student ORDER BY id LIMIT 1", Integer.class);

        jdbcTemplate.update("INSERT INTO s_score(student_id, course_id, score, remark) VALUES (?, ?, ?, ?)",
                studentId, id, 80, "旧版级联");
        jdbcTemplate.update("INSERT INTO s_selected_course(student_id, course_id) VALUES (?, ?)",
                studentId, id);
        jdbcTemplate.update("INSERT INTO s_attendance(course_id, student_id, type, date) VALUES (?, ?, ?, ?)",
                id, studentId, "上午", "2026-12-17");

        // 先让详情进入缓存
        mockMvc.perform(get("/api/courses/" + id).session(admin)).andExpect(status().isOk());

        mockMvc.perform(post("/course/deleteCourse")
                        .param("ids[0]", String.valueOf(id)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        assertEquals(Integer.valueOf(0), countRows("s_score", "course_id", id));
        assertEquals(Integer.valueOf(0), countRows("s_selected_course", "course_id", id));
        assertEquals(Integer.valueOf(0), countRows("s_attendance", "course_id", id));
        assertEquals(Integer.valueOf(0), countRows("s_course", "id", id));

        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isNotFound());
    }

    // ==================== 工具方法 ====================

    private MockHttpSession loginAdmin() throws Exception {
        MockHttpSession session = new MockHttpSession();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", "admin");
        body.put("password", "123456");
        body.put("type", "1");
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
        return session;
    }

    private int createCourseViaApi(MockHttpSession session, String name) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("name", name);
        body.put("teacherId", 9);
        body.put("courseDate", "周四 1-2 节");
        body.put("maxNum", 50);
        body.put("info", "旧版页面回归");
        MvcResult result = mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)).session(session))
                .andExpect(status().isCreated())
                .andReturn();
        String content = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(content).path("data").path("id").asInt();
    }

    private Integer countRows(String table, String column, int value) {
        return jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM " + table + " WHERE " + column + " = ?", Integer.class, value);
    }
}
