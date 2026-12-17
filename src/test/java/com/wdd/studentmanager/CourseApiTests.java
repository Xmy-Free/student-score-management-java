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
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 课程模块 REST 接口专项回归：分页边界、校验规则、权限矩阵、
 * 选课人数一致性、缓存失效与级联删除。
 *
 * <p>每个用例运行在测试事务中并自动回滚，不污染演示数据。</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("课程模块 REST 接口回归")
class CourseApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    // ==================== 分页 ====================

    @Test
    @DisplayName("分页边界：page/size 下限归一，size 上限 100，超大 page 返回空页而非 500")
    void paginationBoundsNormalizedAndCapped() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/api/courses").param("page", "0").param("size", "0").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.page").value(1))
                .andExpect(jsonPath("$.data.size").value(10))
                .andExpect(jsonPath("$.data.records").isArray());

        mockMvc.perform(get("/api/courses").param("page", "-3").param("size", "-1").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.page").value(1))
                .andExpect(jsonPath("$.data.size").value(10));

        mockMvc.perform(get("/api/courses").param("page", "1").param("size", "500").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.page").value(1))
                .andExpect(jsonPath("$.data.size").value(100))
                .andExpect(jsonPath("$.data.records", hasSize(org.hamcrest.Matchers.lessThanOrEqualTo(100))));

        mockMvc.perform(get("/api/courses").param("page", String.valueOf(Integer.MAX_VALUE))
                        .param("size", "100").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.page").value(Integer.MAX_VALUE))
                .andExpect(jsonPath("$.data.records", hasSize(0)));
    }

    // ==================== 更新容量与人数一致性 ====================

    @Test
    @DisplayName("更新课程按实际选课数校验容量，并回写修正冗余 selected_num")
    void updateUsesActualEnrollmentAndHealsSelectedNum() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = firstTeacherId();
        int id = createCourse(admin, uniqueName("容量校验课"), teacherId, 50);
        java.util.List<Integer> studentIds = jdbcTemplate.queryForList(
                "SELECT id FROM s_student ORDER BY id LIMIT 3", Integer.class);

        // 只写选课关系、故意不刷新 selected_num（模拟冗余字段漂移为 0）
        jdbcTemplate.update("INSERT INTO s_selected_course(student_id, course_id) VALUES (?, ?)",
                studentIds.get(0), id);
        jdbcTemplate.update("INSERT INTO s_selected_course(student_id, course_id) VALUES (?, ?)",
                studentIds.get(1), id);

        // 实际 2 人已选，maxNum=1 必须被拒绝
        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("容量校验课" + id, teacherId, 1))).session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        // 合法更新：selected_num 被修正为实际人数 2
        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("容量校验课" + id, teacherId, 2))).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.selectedNum").value(2));
        assertEquals(Integer.valueOf(2), jdbcTemplate.queryForObject(
                "SELECT selected_num FROM s_course WHERE id = ?", Integer.class, id));

        // 冗余值被错误抬高时同样以实际人数为准并自愈
        jdbcTemplate.update("INSERT INTO s_selected_course(student_id, course_id) VALUES (?, ?)",
                studentIds.get(2), id);
        jdbcTemplate.update("UPDATE s_course SET selected_num = 99 WHERE id = ?", id);
        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("容量校验课" + id, teacherId, 3))).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.selectedNum").value(3));
        assertEquals(Integer.valueOf(3), jdbcTemplate.queryForObject(
                "SELECT selected_num FROM s_course WHERE id = ?", Integer.class, id));
    }

    // ==================== 缓存一致性 ====================

    @Test
    @DisplayName("课程详情缓存后录入/删除成绩，详情已选人数立即失效刷新")
    void detailCacheEvictedWhenScoreChangesSelectedNum() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = firstTeacherId();
        int id = createCourse(admin, uniqueName("缓存人数课"), teacherId, 50);
        int studentId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_student ORDER BY id LIMIT 1", Integer.class);

        // 第一次读：写入缓存 selectedNum=0
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.selectedNum").value(0));

        // 成绩服务录入成绩并刷新 selected_num，必须同步失效课程详情缓存
        MvcResult created = mockMvc.perform(post("/api/scores").contentType(MediaType.APPLICATION_JSON)
                        .content(json(scoreBody(studentId, id, 88, "缓存回归")))
                        .session(admin))
                .andExpect(status().isCreated())
                .andReturn();
        int scoreId = dataId(created);

        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.selectedNum").value(1));

        // 删除成绩后缓存同样失效，人数回到 0
        mockMvc.perform(delete("/api/scores/" + scoreId).session(admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.selectedNum").value(0));
    }

    @Test
    @DisplayName("课程详情缓存后被教师 force 级联删除，详情返回 404 而非缓存旧值")
    void detailCacheEvictedWhenTeacherForceDeletesCourses() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = createTeacher(admin, "课程缓存师" + System.nanoTime());
        int id = createCourse(admin, uniqueName("级联缓存课"), teacherId, 50);

        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.teacherId").value(teacherId));

        mockMvc.perform(delete("/api/teachers/" + teacherId).param("force", "true").session(admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/courses/" + id).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
    }

    // ==================== 课程名唯一约束 ====================

    @Test
    @DisplayName("重名新增/改名返回 409，保留自身原名允许保存，且数据库存在唯一索引兜底")
    void duplicateNameRejectedOnCreateAndUpdateButSelfRenameAllowed() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = firstTeacherId();
        String nameA = uniqueName("唯一课A");
        String nameB = uniqueName("唯一课B");
        createCourse(admin, nameA, teacherId, 50);
        int idB = createCourse(admin, nameB, teacherId, 50);

        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(nameA, teacherId, 50))).session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        mockMvc.perform(put("/api/courses/" + idB).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(nameA, teacherId, 50))).session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        mockMvc.perform(put("/api/courses/" + idB).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(nameB, teacherId, 60))).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value(nameB));

        Integer uniqueIndex = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.statistics "
                        + "WHERE table_schema = DATABASE() AND table_name = 's_course' "
                        + "AND index_name = 'uk_course_name' AND non_unique = 0",
                Integer.class);
        assertEquals(Integer.valueOf(1), uniqueIndex, "s_course.name 缺少唯一索引 uk_course_name");
    }

    // ==================== 字段规范化 ====================

    @Test
    @DisplayName("课程名/上课时间/简介去除首尾空白，空白可选字段落库为 null")
    void optionalFieldsTrimmedAndBlankStoredAsNull() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = firstTeacherId();
        String rawName = uniqueName("规范化课");
        Map<String, Object> body = courseBody("  " + rawName + "  ", teacherId, 50);
        body.put("courseDate", "  周一 3-4 节  ");
        body.put("info", "    ");

        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)).session(admin))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.name").value(rawName))
                .andExpect(jsonPath("$.data.courseDate").value("周一 3-4 节"))
                .andExpect(jsonPath("$.data.info").value(org.hamcrest.Matchers.nullValue()));

        Integer id = jdbcTemplate.queryForObject(
                "SELECT id FROM s_course WHERE name = ?", Integer.class, rawName);
        Map<String, Object> updateBody = courseBody(rawName, teacherId, 50);
        updateBody.put("courseDate", "   ");
        updateBody.put("info", "  课程简介  ");
        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(updateBody)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.courseDate").value(org.hamcrest.Matchers.nullValue()))
                .andExpect(jsonPath("$.data.info").value("课程简介"));
    }

    // ==================== 级联删除 ====================

    @Test
    @DisplayName("删除课程级联清理考勤、成绩与选课记录")
    void deleteCourseCascadesAttendanceScoresAndSelections() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = firstTeacherId();
        int id = createCourse(admin, uniqueName("级联删除课"), teacherId, 50);
        int studentId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_student ORDER BY id LIMIT 1", Integer.class);

        jdbcTemplate.update("INSERT INTO s_score(student_id, course_id, score, remark) VALUES (?, ?, ?, ?)",
                studentId, id, 85, "级联删除");
        jdbcTemplate.update("INSERT INTO s_selected_course(student_id, course_id) VALUES (?, ?)",
                studentId, id);
        jdbcTemplate.update("INSERT INTO s_attendance(course_id, student_id, type, date) VALUES (?, ?, ?, ?)",
                id, studentId, "上午", "2026-12-17");

        mockMvc.perform(delete("/api/courses/" + id).session(admin))
                .andExpect(status().isNoContent());

        assertEquals(Integer.valueOf(0), countRows("s_score", "course_id", id));
        assertEquals(Integer.valueOf(0), countRows("s_selected_course", "course_id", id));
        assertEquals(Integer.valueOf(0), countRows("s_attendance", "course_id", id));
        assertEquals(Integer.valueOf(0), countRows("s_course", "id", id));
    }

    @Test
    @DisplayName("教师 force 级联删除同时清理其课程考勤记录")
    void teacherForceDeleteCascadesCourseAttendance() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = createTeacher(admin, "考勤级联师" + System.nanoTime());
        int id = createCourse(admin, uniqueName("考勤级联课"), teacherId, 50);
        int studentId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_student ORDER BY id LIMIT 1", Integer.class);
        jdbcTemplate.update("INSERT INTO s_attendance(course_id, student_id, type, date) VALUES (?, ?, ?, ?)",
                id, studentId, "下午", "2026-12-17");

        mockMvc.perform(delete("/api/teachers/" + teacherId).param("force", "true").session(admin))
                .andExpect(status().isNoContent());

        assertEquals(Integer.valueOf(0), countRows("s_attendance", "course_id", id));
        assertEquals(Integer.valueOf(0), countRows("s_course", "id", id));
        assertEquals(Integer.valueOf(0), countRows("s_teacher", "id", teacherId));
    }

    // ==================== 权限与校验边界 ====================

    @Test
    @DisplayName("权限矩阵：未登录 401；学生只读；教师可增改不可删；管理员全部放行")
    void roleMatrixEnforcedOnCourseEndpoints() throws Exception {
        mockMvc.perform(get("/api/courses"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));
        mockMvc.perform(get("/api/courses/1"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));

        MockHttpSession student = login("张三纷", "123456", "2");
        mockMvc.perform(get("/api/courses").session(student)).andExpect(status().isOk());
        mockMvc.perform(get("/api/courses/1").session(student)).andExpect(status().isOk());
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(uniqueName("学生越权"), firstTeacherId(), 50))).session(student))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
        mockMvc.perform(put("/api/courses/1").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody("学生越权改", firstTeacherId(), 50))).session(student))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/courses/1").session(student))
                .andExpect(status().isForbidden());

        MockHttpSession teacher = login("张三", "123456", "3");
        int teacherId = firstTeacherId();
        String name = uniqueName("教师可管课");
        mockMvc.perform(get("/api/courses").session(teacher)).andExpect(status().isOk());
        MvcResult created = mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(name, teacherId, 50))).session(teacher))
                .andExpect(status().isCreated())
                .andReturn();
        int id = dataId(created);
        mockMvc.perform(put("/api/courses/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(name, teacherId, 60))).session(teacher))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.maxNum").value(60));
        mockMvc.perform(delete("/api/courses/" + id).session(teacher))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
    }

    @Test
    @DisplayName("请求体校验：必填、长度、人数范围与类型错误均返回 400 字段级错误")
    void requestValidationRejectsInvalidFields() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = firstTeacherId();

        Map<String, Object> blankName = courseBody("   ", teacherId, 50);
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(blankName)).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400))
                .andExpect(jsonPath("$.data.name").exists());

        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(repeat("课", 33), teacherId, 50))).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.name").exists());

        Map<String, Object> missingTeacher = courseBody(uniqueName("缺教师"), null, 50);
        missingTeacher.remove("teacherId");
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(missingTeacher)).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.teacherId").exists());

        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(uniqueName("零人课"), teacherId, 0))).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.maxNum").exists());

        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(uniqueName("超限课"), teacherId, 201))).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.maxNum").exists());

        Map<String, Object> longInfo = courseBody(uniqueName("长简介课"), teacherId, 50);
        longInfo.put("info", repeat("介", 129));
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(longInfo)).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.info").exists());

        Map<String, Object> longDate = courseBody(uniqueName("长时间课"), teacherId, 50);
        longDate.put("courseDate", repeat("时", 33));
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(longDate)).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.courseDate").exists());

        Map<String, Object> badType = courseBody(uniqueName("类型错误课"), teacherId, 50);
        badType.put("teacherId", "abc");
        mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(badType)).session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));

        mockMvc.perform(get("/api/courses/abc").session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));
    }

    @Test
    @DisplayName("详情/修改/删除不存在课程均返回 404")
    void missingResourcesReturnNotFound() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int missingId = 99999999;
        int teacherId = firstTeacherId();

        mockMvc.perform(get("/api/courses/" + missingId).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
        mockMvc.perform(put("/api/courses/" + missingId).contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(uniqueName("不存在改"), teacherId, 50))).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
        mockMvc.perform(delete("/api/courses/" + missingId).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
    }

    @Test
    @DisplayName("列表按课程名模糊与授课教师筛选，组合条件无匹配返回空集")
    void listFiltersByNameAndTeacher() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int teacherId = firstTeacherId();
        String name = uniqueName("筛选回归课");
        createCourse(admin, name, teacherId, 50);

        mockMvc.perform(get("/api/courses").param("name", "筛选回归课")
                        .param("teacherId", String.valueOf(teacherId)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(1))
                .andExpect(jsonPath("$.data.records[0].name").value(name))
                .andExpect(jsonPath("$.data.records[0].teacherId").value(teacherId));

        mockMvc.perform(get("/api/courses").param("name", name)
                        .param("teacherId", String.valueOf(teacherId + 99999)).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(0))
                .andExpect(jsonPath("$.data.records", hasSize(0)));

        mockMvc.perform(get("/api/courses").param("teacherId", String.valueOf(teacherId))
                        .param("size", "100").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total", org.hamcrest.Matchers.greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.records[*].teacherId", everyItem(is(teacherId))));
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

    private Map<String, Object> courseBody(String name, Object teacherId, Object maxNum) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("name", name);
        body.put("teacherId", teacherId);
        body.put("courseDate", "周一 1-2 节");
        body.put("maxNum", maxNum);
        body.put("info", "课程回归测试");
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

    private int createCourse(MockHttpSession session, String name, int teacherId, int maxNum) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON)
                        .content(json(courseBody(name, teacherId, maxNum))).session(session))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201))
                .andReturn();
        return dataId(result);
    }

    private int firstTeacherId() {
        Integer id = jdbcTemplate.queryForObject("SELECT id FROM s_teacher ORDER BY id LIMIT 1", Integer.class);
        return id == null ? 0 : id;
    }

    private int createTeacher(MockHttpSession session, String username) throws Exception {
        Integer collegeId = jdbcTemplate.queryForObject("SELECT id FROM s_college ORDER BY id LIMIT 1", Integer.class);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", username);
        body.put("password", "123456");
        body.put("collegeId", collegeId);
        body.put("sex", "男");
        MvcResult result = mockMvc.perform(post("/api/teachers").contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)).session(session))
                .andExpect(status().isCreated())
                .andReturn();
        return dataId(result);
    }

    private String uniqueName(String prefix) {
        return prefix + System.nanoTime();
    }

    private Integer countRows(String table, String column, int value) {
        return jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM " + table + " WHERE " + column + " = ?", Integer.class, value);
    }

    private String repeat(String text, int times) {
        StringBuilder builder = new StringBuilder(text.length() * times);
        for (int i = 0; i < times; i++) {
            builder.append(text);
        }
        return builder.toString();
    }
}
