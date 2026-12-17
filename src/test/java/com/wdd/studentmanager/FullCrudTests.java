package com.wdd.studentmanager;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.mybatis.spring.SqlSessionTemplate;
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
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 全模块 CRUD 集成测试：5 个业务模块 × 5 类接口（列表/详情/新增/修改/删除）
 * + 业务校验（400/409）+ 跨表事务一致性 + 缓存命中与失效。
 *
 * <p>测试方法整体事务回滚，测试数据使用唯一时间戳后缀，不污染演示数据。</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("全模块 CRUD 全量回归")
class FullCrudTests {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;
    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private SqlSessionTemplate sqlSessionTemplate;

    /** JDBC 直改后清空 MyBatis 一级缓存，保证后续 Mapper 查询读到新值 */
    private void clearMyBatisCache() {
        sqlSessionTemplate.clearCache();
    }

    // ==================== 学生模块 ====================

    @Test
    @DisplayName("学生-列表筛选/详情/新增201/修改200/删除204/删除后404")
    void studentFullCrud() throws Exception {
        MockHttpSession admin = loginAdmin();
        String suffix = suffix();

        mockMvc.perform(get("/api/students").param("page", "1").param("size", "5").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.records[0].clazzName").exists());

        int clazzId = firstClazzId();
        int id = createStudent(admin, "CRUDstu" + suffix, clazzId);
        MvcResult detail = mockMvc.perform(get("/api/students/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.username").value("CRUDstu" + suffix))
                .andReturn();
        assertEquals(id, dataId(detail));

        Map<String, Object> updateBody = studentBody("CRUDstuNew" + suffix, clazzId);
        updateBody.put("mobile", "13900000000");
        mockMvc.perform(put("/api/students/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(updateBody)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("CRUDstuNew" + suffix));
        mockMvc.perform(get("/api/students").param("name", "CRUDstuNew" + suffix).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(1));

        mockMvc.perform(delete("/api/students/" + id).session(admin)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/students/" + id).session(admin))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value(404));
    }

    // ==================== 教师模块 ====================

    @Test
    @DisplayName("教师-列表/详情/新增/修改/删除；有课时删除409，force=true级联删除")
    void teacherFullCrudWithForceDelete() throws Exception {
        MockHttpSession admin = loginAdmin();
        String suffix = suffix();
        int collegeId = firstCollegeId();

        mockMvc.perform(get("/api/teachers").param("page", "1").param("size", "5").session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.records[0].collegeName").exists());

        int id = createTeacher(admin, "CRUDtea" + suffix, collegeId);
        mockMvc.perform(get("/api/teachers/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.username").value("CRUDtea" + suffix));

        Map<String, Object> updateBody = teacherBody("CRUDteaNew" + suffix, collegeId);
        mockMvc.perform(put("/api/teachers/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(updateBody)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("CRUDteaNew" + suffix));

        // 为该教师挂一门课程，验证存在授课时禁止删除（409）
        int courseId = createCourseForTeacher(admin, "CRUDforceCourse" + suffix, id);
        assertTrue(courseId > 0);
        mockMvc.perform(delete("/api/teachers/" + id).session(admin))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(409));

        // force=true 级联删除教师、课程、选课、成绩后详情 404
        mockMvc.perform(delete("/api/teachers/" + id).param("force", "true").session(admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/teachers/" + id).session(admin)).andExpect(status().isNotFound());
        assertEquals(0, count("SELECT COUNT(*) FROM s_course WHERE teacher_id = " + id));
    }

    // ==================== 班级模块 ====================

    @Test
    @DisplayName("班级-列表含人数/详情/新增/修改/重名409/有学生删除409/合并事务")
    void clazzFullCrudAndMerge() throws Exception {
        MockHttpSession admin = loginAdmin();
        String suffix = suffix();

        mockMvc.perform(get("/api/classes").param("page", "1").param("size", "5").session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.records[0].studentCount").exists());

        int id = createClazz(admin, "CRUD班" + suffix);
        mockMvc.perform(get("/api/classes/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value("CRUD班" + suffix));

        Map<String, Object> body = clazzBody("CRUD班改" + suffix);
        mockMvc.perform(put("/api/classes/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("CRUD班改" + suffix));

        mockMvc.perform(post("/api/classes").contentType(MediaType.APPLICATION_JSON)
                        .content(json(clazzBody("CRUD班改" + suffix))).session(admin))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(409));

        // 挂一个学生，验证有学生时禁止删除
        int studentId = createStudent(admin, "CRUDclsStu" + suffix, id);
        mockMvc.perform(delete("/api/classes/" + id).session(admin))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(409));

        // 合并事务：学生迁移到目标班级，源班级删除
        int targetId = createClazz(admin, "CRUD目标" + suffix);
        mockMvc.perform(post("/api/classes/" + id + "/merge").param("targetId", String.valueOf(targetId)).session(admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/students/" + studentId).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.clazzId").value(targetId));
        mockMvc.perform(get("/api/classes/" + id).session(admin)).andExpect(status().isNotFound());
    }

    // ==================== 课程模块 ====================

    @Test
    @DisplayName("课程-列表含教师名/详情/新增/修改/教师不存在400/重名409/最大人数小于已选409")
    void courseFullCrudAndValidation() throws Exception {
        MockHttpSession admin = loginAdmin();
        String suffix = suffix();

        mockMvc.perform(get("/api/courses").param("page", "1").param("size", "5").session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.records[0].teacherName").exists());

        int teacherId = firstTeacherId();
        int id = createCourseForTeacher(admin, "CRUD课" + suffix, teacherId);
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value("CRUD课" + suffix));

        Map<String, Object> updateBody = courseBody("CRUD课改" + suffix, teacherId, 100);
        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(updateBody)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("CRUD课改" + suffix));

        // 教师不存在 400
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("CRUD无效教师" + suffix, 99999999, 100))).session(admin))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value(400));
        // 课程重名 409
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("CRUD课改" + suffix, teacherId, 100))).session(admin))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(409));

        // 最大人数小于已选人数 409：构造 2 人选课后，把 maxNum 调为 1
        int studentId = firstStudentId();
        int studentId2 = secondStudentId();
        jdbcTemplate.update("INSERT INTO s_score(course_id, student_id, score, remark) VALUES (?,?,?,?)",
                id, studentId, 88, "crud");
        jdbcTemplate.update("INSERT INTO s_selected_course(student_id, course_id) VALUES (?,?)", studentId, id);
        jdbcTemplate.update("INSERT INTO s_selected_course(student_id, course_id) VALUES (?,?)", studentId2, id);
        jdbcTemplate.update("UPDATE s_course SET selected_num=(SELECT COUNT(*) FROM s_selected_course WHERE course_id=?) WHERE id=?", id, id);
        clearMyBatisCache();
        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("CRUD课改" + suffix, teacherId, 1))).session(admin))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(409));

        mockMvc.perform(delete("/api/courses/" + id).session(admin)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/courses/" + id).session(admin)).andExpect(status().isNotFound());
    }

    // ==================== 成绩模块 ====================

    @Test
    @DisplayName("成绩-列表含学生课程名/详情/新增201/修改/删除204/重复409/学生课程不存在400/选课同步")
    void scoreFullCrudAndConsistency() throws Exception {
        MockHttpSession admin = loginAdmin();
        String suffix = suffix();

        mockMvc.perform(get("/api/scores").param("page", "1").param("size", "5").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.records[0].studentName").exists())
                .andExpect(jsonPath("$.data.records[0].courseName").exists());

        Map<String, Object> pair = jdbcTemplate.queryForMap(
                "SELECT s.id AS student_id, c.id AS course_id FROM s_student s "
                        + "CROSS JOIN s_course c LEFT JOIN s_score sc "
                        + "ON sc.student_id=s.id AND sc.course_id=c.id "
                        + "WHERE sc.id IS NULL LIMIT 1");
        int studentId = ((Number) pair.get("student_id")).intValue();
        int courseId = ((Number) pair.get("course_id")).intValue();

        MvcResult created = mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, 88, "CRUD" + suffix))).session(admin))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.code").value(201)).andReturn();
        int id = dataId(created);

        mockMvc.perform(get("/api/scores/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.studentName").exists())
                .andExpect(jsonPath("$.data.courseName").exists());

        mockMvc.perform(put("/api/scores/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, 92, "CRUD改" + suffix))).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.score").value(92));

        // 重复录入 409
        mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, courseId, 70, "dup"))).session(admin))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(409));
        // 学生不存在 400
        mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(99999999, courseId, 70, "bad"))).session(admin))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value(400));
        // 课程不存在 400
        mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, 99999999, 70, "bad"))).session(admin))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value(400));

        mockMvc.perform(delete("/api/scores/" + id).session(admin)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/scores/" + id).session(admin)).andExpect(status().isNotFound());
        // 删除后课程已选人数与选课表一致
        Integer selected = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE course_id=?", Integer.class, courseId);
        Integer num = jdbcTemplate.queryForObject(
                "SELECT selected_num FROM s_course WHERE id=?", Integer.class, courseId);
        assertEquals(selected, num);
    }

    // ==================== 缓存 ====================

    @Test
    @DisplayName("缓存-课程详情第二次命中，修改后失效返回新值")
    void courseCacheHitAndEvict() throws Exception {
        MockHttpSession admin = loginAdmin();
        String suffix = suffix();
        int teacherId = firstTeacherId();
        int id = createCourseForTeacher(admin, "CACHE课" + suffix, teacherId);

        // 第一次读：写入缓存
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value("CACHE课" + suffix));
        // 第二次读：命中缓存
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value("CACHE课" + suffix));

        // 绕过 Service 直接改库，若仍读缓存应返回旧值；随后走 update 触发 @CacheEvict
        jdbcTemplate.update("UPDATE s_course SET name=? WHERE id=?", "DB直改" + suffix, id);
        clearMyBatisCache();
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value("CACHE课" + suffix));

        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("CACHE课新" + suffix, teacherId, 100))).session(admin))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value("CACHE课新" + suffix));
    }

    // ==================== 工具方法 ====================

    private MockHttpSession loginAdmin() throws Exception {
        MockHttpSession session = new MockHttpSession();
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(loginBody("admin", "123456", "1"))).session(session))
                .andExpect(status().isOk());
        return session;
    }

    private String suffix() {
        return String.valueOf(System.nanoTime());
    }

    private String json(Object o) throws Exception {
        return objectMapper.writeValueAsString(o);
    }

    private int dataId(MvcResult result) throws Exception {
        String content = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(content).path("data").path("id").asInt();
    }

    private int count(String sql) {
        return jdbcTemplate.queryForObject(sql, Integer.class);
    }

    private int firstClazzId() {
        return jdbcTemplate.queryForObject("SELECT id FROM s_clazz ORDER BY id LIMIT 1", Integer.class);
    }

    private int firstCollegeId() {
        return jdbcTemplate.queryForObject("SELECT id FROM s_college ORDER BY id LIMIT 1", Integer.class);
    }

    private int firstTeacherId() {
        return jdbcTemplate.queryForObject("SELECT id FROM s_teacher ORDER BY id LIMIT 1", Integer.class);
    }

    private int firstStudentId() {
        return jdbcTemplate.queryForObject("SELECT id FROM s_student ORDER BY id LIMIT 1", Integer.class);
    }

    private int secondStudentId() {
        return jdbcTemplate.queryForObject("SELECT id FROM s_student ORDER BY id LIMIT 1, 1", Integer.class);
    }

    private Map<String, Object> loginBody(String u, String p, String t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("username", u); m.put("password", p); m.put("type", t);
        return m;
    }

    private Map<String, Object> studentBody(String username, int clazzId) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("username", username); m.put("password", "123456"); m.put("clazzId", clazzId);
        m.put("sex", "男"); m.put("mobile", "13800000000");
        return m;
    }

    private Map<String, Object> teacherBody(String username, int collegeId) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("username", username); m.put("password", "123456"); m.put("collegeId", collegeId);
        m.put("sex", "男"); m.put("mobile", "13800000000");
        return m;
    }

    private Map<String, Object> clazzBody(String name) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("name", name); m.put("info", "CRUD测试班级"); m.put("collegeId", firstCollegeId());
        return m;
    }

    private Map<String, Object> courseBody(String name, int teacherId, int maxNum) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("name", name); m.put("teacherId", teacherId); m.put("maxNum", maxNum);
        m.put("courseDate", "周一1-2节"); m.put("info", "CRUD测试课程");
        return m;
    }

    private Map<String, Object> scoreBody(int studentId, int courseId, int score, String remark) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("studentId", studentId); m.put("courseId", courseId);
        m.put("score", new BigDecimal(score)); m.put("remark", remark);
        return m;
    }

    private int createStudent(MockHttpSession session, String username, int clazzId) throws Exception {
        MvcResult r = mockMvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON)
                .content(json(studentBody(username, clazzId))).session(session))
                .andExpect(status().isCreated()).andReturn();
        return dataId(r);
    }

    private int createTeacher(MockHttpSession session, String username, int collegeId) throws Exception {
        MvcResult r = mockMvc.perform(post("/api/teachers").contentType(MediaType.APPLICATION_JSON)
                .content(json(teacherBody(username, collegeId))).session(session))
                .andExpect(status().isCreated()).andReturn();
        return dataId(r);
    }

    private int createClazz(MockHttpSession session, String name) throws Exception {
        MvcResult r = mockMvc.perform(post("/api/classes").contentType(MediaType.APPLICATION_JSON)
                .content(json(clazzBody(name))).session(session))
                .andExpect(status().isCreated()).andReturn();
        return dataId(r);
    }

    private int createCourseForTeacher(MockHttpSession session, String name, int teacherId) throws Exception {
        MvcResult r = mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                .content(json(courseBody(name, teacherId, 100))).session(session))
                .andExpect(status().isCreated()).andReturn();
        return dataId(r);
    }
}
