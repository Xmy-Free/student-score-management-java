package com.wdd.studentmanager;

import com.fasterxml.jackson.databind.JsonNode;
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

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 成绩模块 REST 接口回归测试：入参边界、行级权限、教师操作范围、
 * 成绩修改/删除时的选课与课程已选人数同步。
 *
 * <p>每个用例运行在测试事务中并自动回滚，不污染演示数据。</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("成绩模块 REST 接口回归")
class ScoreApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    @DisplayName("成绩校验：0/100 边界合法，越界、超过两位小数、超长备注均返回 400")
    void scoreValidationBoundaries() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        Map<String, Object> pair = freePair(0);
        int studentId = ((Number) pair.get("student_id")).intValue();
        int courseId = ((Number) pair.get("course_id")).intValue();

        mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, new BigDecimal("-0.01"), "负数")))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, new BigDecimal("100.01"), "超过100")))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, new BigDecimal("88.888"), "三位小数")))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, new BigDecimal("88.5"), repeat("备", 129))))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        // 边界值 0 与 100 可以正常录入和修改
        int id = createScore(admin, studentId, courseId, new BigDecimal("0"));
        mockMvc.perform(get("/api/scores/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.score").value(0));

        mockMvc.perform(put("/api/scores/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, new BigDecimal("100.00"), "满分")))
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.score").value(100));

        mockMvc.perform(put("/api/scores/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, new BigDecimal("99.999"), "非法修改")))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        mockMvc.perform(get("/api/scores/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.score").value(100));
    }

    @Test
    @DisplayName("学生只能查看自己的成绩详情，查看他人成绩返回 403")
    void studentCanOnlyReadOwnScoreDetail() throws Exception {
        MockHttpSession student = login("张三纷", "123456", "2");
        Integer ownScoreId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_score WHERE student_id = 2 ORDER BY id LIMIT 1", Integer.class);
        Integer otherScoreId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_score WHERE student_id <> 2 ORDER BY id LIMIT 1", Integer.class);
        assertNotNull(ownScoreId);
        assertNotNull(otherScoreId);

        mockMvc.perform(get("/api/scores/" + ownScoreId).session(student))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.studentId").value(2));
        mockMvc.perform(get("/api/scores/" + otherScoreId).session(student))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
    }

    @Test
    @DisplayName("教师可录入与修改成绩，但删除成绩返回 403")
    void teacherCanCreateAndUpdateScoreButCannotDelete() throws Exception {
        MockHttpSession teacher = login("张三", "123456", "3");
        Map<String, Object> pair = freePair(0);
        int studentId = ((Number) pair.get("student_id")).intValue();
        int courseId = ((Number) pair.get("course_id")).intValue();

        int id = createScore(teacher, studentId, courseId, new BigDecimal("76.5"));
        mockMvc.perform(put("/api/scores/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, new BigDecimal("81.5"), "教师修改")))
                        .session(teacher))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.score").value(81.5));
        mockMvc.perform(delete("/api/scores/" + id).session(teacher))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
    }

    @Test
    @DisplayName("修改成绩变更学生/课程时同步选课与人数，目标组合已存在返回 409，成绩不存在返回 404")
    void updateScoreMovesSelectedCourseAndRejectsDuplicateTarget() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        Map<String, Object> pairA = freePair(0);
        Map<String, Object> pairB = freePair(1);
        Map<String, Object> pairC = freePair(2);
        int studentA = ((Number) pairA.get("student_id")).intValue();
        int courseA = ((Number) pairA.get("course_id")).intValue();
        int studentB = ((Number) pairB.get("student_id")).intValue();
        int courseB = ((Number) pairB.get("course_id")).intValue();
        int studentC = ((Number) pairC.get("student_id")).intValue();
        int courseC = ((Number) pairC.get("course_id")).intValue();

        int scoreA = createScore(admin, studentA, courseA, new BigDecimal("70"));
        createScore(admin, studentC, courseC, new BigDecimal("80"));

        // 目标学生-课程组合已经存在成绩 → 409，原记录保持不变
        mockMvc.perform(put("/api/scores/" + scoreA).contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentC, courseC, new BigDecimal("75"), "重复目标")))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        // 迁移到空闲组合 → 200，原选课清理、新选课补齐
        mockMvc.perform(put("/api/scores/" + scoreA).contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentB, courseB, new BigDecimal("75"), "迁移")))
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.studentId").value(studentB))
                .andExpect(jsonPath("$.data.courseId").value(courseB));

        assertEquals(Integer.valueOf(0), jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE student_id = ? AND course_id = ?",
                Integer.class, studentA, courseA));
        assertEquals(Integer.valueOf(1), jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE student_id = ? AND course_id = ?",
                Integer.class, studentB, courseB));
        assertEquals(Integer.valueOf(1), jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE student_id = ? AND course_id = ?",
                Integer.class, studentC, courseC));
        assertSelectedNumMatches(courseA);
        assertSelectedNumMatches(courseB);
        assertSelectedNumMatches(courseC);

        mockMvc.perform(put("/api/scores/99999999").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentB, courseB, new BigDecimal("75"), "不存在")))
                        .session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
    }

    @Test
    @DisplayName("删除成绩同步清理选课并刷新课程已选人数，删除不存在成绩返回 404")
    void deleteScoreDetachesSelectedCourseAndRefreshesCount() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        Map<String, Object> pair = freePair(0);
        int studentId = ((Number) pair.get("student_id")).intValue();
        int courseId = ((Number) pair.get("course_id")).intValue();

        int id = createScore(admin, studentId, courseId, new BigDecimal("66"));
        assertEquals(Integer.valueOf(1), jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE student_id = ? AND course_id = ?",
                Integer.class, studentId, courseId));
        assertSelectedNumMatches(courseId);

        mockMvc.perform(delete("/api/scores/" + id).session(admin))
                .andExpect(status().isNoContent());
        assertEquals(Integer.valueOf(0), jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE student_id = ? AND course_id = ?",
                Integer.class, studentId, courseId));
        mockMvc.perform(get("/api/scores/" + id).session(admin))
                .andExpect(status().isNotFound());
        assertSelectedNumMatches(courseId);

        mockMvc.perform(delete("/api/scores/" + id).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
    }

    @Test
    @DisplayName("成绩列表支持按分数区间筛选，非法区间返回 400")
    void scoreListFiltersByScoreRange() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        Integer expected = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_score WHERE score >= 80 AND score <= 90", Integer.class);
        MvcResult result = mockMvc.perform(get("/api/scores")
                        .param("minScore", "80").param("maxScore", "90")
                        .param("size", "100").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.total").value(expected))
                .andReturn();
        JsonNode records = objectMapper.readTree(result.getResponse()
                .getContentAsString(StandardCharsets.UTF_8)).path("data").path("records");
        assertTrue(records.size() > 0);
        for (JsonNode record : records) {
            BigDecimal score = record.path("score").decimalValue();
            assertTrue(score.compareTo(new BigDecimal("80")) >= 0
                    && score.compareTo(new BigDecimal("90")) <= 0, "越界成绩：" + score);
        }

        // 与课程条件组合筛选
        Integer comboExpected = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_score WHERE score >= 90 AND course_id = 2", Integer.class);
        mockMvc.perform(get("/api/scores")
                        .param("minScore", "90").param("courseId", "2").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(comboExpected));

        mockMvc.perform(get("/api/scores").param("minScore", "90").param("maxScore", "80").session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));
        mockMvc.perform(get("/api/scores").param("minScore", "-1").session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));
        mockMvc.perform(get("/api/scores").param("maxScore", "101").session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));
    }

    // ==================== 工具方法 ====================

    private MockHttpSession login(String username, String password, String type) throws Exception {
        MockHttpSession session = new MockHttpSession();
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(loginBody(username, password, type))).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
        return session;
    }

    private Map<String, Object> loginBody(String username, String password, String type) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", username);
        body.put("password", password);
        body.put("type", type);
        return body;
    }

    private Map<String, Object> scoreBody(int studentId, int courseId, Object score, String remark) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("studentId", studentId);
        body.put("courseId", courseId);
        body.put("score", score);
        body.put("remark", remark);
        return body;
    }

    private String json(Object object) throws Exception {
        return objectMapper.writeValueAsString(object);
    }

    private int dataId(MvcResult result) throws Exception {
        String content = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(content).path("data").path("id").asInt();
    }

    private int createScore(MockHttpSession session, int studentId, int courseId, BigDecimal score) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, score, "回归测试"))).session(session))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201))
                .andReturn();
        return dataId(result);
    }

    /** 取一个既没有成绩也没有选课记录的学生-课程组合，避免依赖演示数据 */
    private Map<String, Object> freePair(int offset) {
        return jdbcTemplate.queryForMap(
                "SELECT s.id AS student_id, c.id AS course_id "
                        + "FROM s_student s CROSS JOIN s_course c "
                        + "LEFT JOIN s_score sc ON sc.student_id = s.id AND sc.course_id = c.id "
                        + "LEFT JOIN s_selected_course sel ON sel.student_id = s.id AND sel.course_id = c.id "
                        + "WHERE sc.id IS NULL AND sel.id IS NULL "
                        + "ORDER BY s.id, c.id LIMIT 1 OFFSET " + offset);
    }

    private void assertSelectedNumMatches(int courseId) {
        Integer selected = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE course_id = ?", Integer.class, courseId);
        Integer selectedNum = jdbcTemplate.queryForObject(
                "SELECT selected_num FROM s_course WHERE id = ?", Integer.class, courseId);
        assertEquals(selected, selectedNum);
    }

    private String repeat(String text, int times) {
        StringBuilder builder = new StringBuilder(text.length() * times);
        for (int i = 0; i < times; i++) {
            builder.append(text);
        }
        return builder.toString();
    }
}
