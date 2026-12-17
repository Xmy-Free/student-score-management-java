package com.wdd.studentmanager;

import com.fasterxml.jackson.databind.ObjectMapper;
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

import static org.hamcrest.Matchers.emptyString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * REST API 集成测试：覆盖登录鉴权、权限拦截、分页查询、CRUD 与事务性业务场景。
 * 使用 JUnit 5 + MockMvc，测试方法整体回滚，不污染数据库。
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ApiIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void unauthenticatedRequestReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/students"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));
    }

    @Test
    void loginValidationFailsWhenUsernameMissingOrBlank() throws Exception {
        String missingUsername = objectMapper.writeValueAsString(loginBody(null, "123456", "1"));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(missingUsername))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400))
                .andExpect(jsonPath("$.data.username").exists());

        String blankUsername = objectMapper.writeValueAsString(loginBody("", "123456", "1"));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(blankUsername))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400))
                .andExpect(jsonPath("$.data.username").exists());
    }

    @Test
    void adminLoginSucceedsAndWrongPasswordReturnsUnauthorized() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginBody("admin", "123456", "1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.role").value("1"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginBody("admin", "wrong-password", "1"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));
    }

    @Test
    void studentPageReturnsPagedRecordsWithClazzName() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/api/students").param("page", "1").param("size", "2").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.total", greaterThanOrEqualTo(60)))
                .andExpect(jsonPath("$.data.records[0].clazzName").value(not(emptyString())));
    }

    @Test
    void clazzPageReturnsStudentCount() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/api/classes").param("page", "1").param("size", "2").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.records[0].studentCount").exists());
    }

    @Test
    void coursePageReturnsTeacherName() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/api/courses").param("page", "1").param("size", "2").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.records[0].teacherName").value(not(emptyString())));
    }

    @Test
    void scorePageReturnsStudentNameAndCourseName() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/api/scores").param("page", "1").param("size", "2").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.records[0].studentName").value(not(emptyString())))
                .andExpect(jsonPath("$.data.records[0].courseName").value(not(emptyString())));
    }

    @Test
    void studentOnlySeesOwnScoresAndCannotCreateScore() throws Exception {
        MockHttpSession student = new MockHttpSession();
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginBody("张三纷", "123456", "2")))
                        .session(student))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(2))
                .andExpect(jsonPath("$.data.role").value("2"));

        mockMvc.perform(get("/api/scores").session(student))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.total", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.records[*].studentId", everyItem(is(2))));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("studentId", 2);
        body.put("courseId", 1);
        body.put("score", 88);
        mockMvc.perform(post("/api/scores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(student))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
    }

    @Test
    void teacherCannotDeleteTeacher() throws Exception {
        MockHttpSession teacher = login("张三", "123456", "3");

        mockMvc.perform(delete("/api/teachers/9").session(teacher))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
    }

    @Test
    void studentCreateAndDeleteRoundTrip() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", "apiCreate" + System.nanoTime());
        body.put("password", "123456");
        body.put("clazzId", 1);
        body.put("sex", "男");
        body.put("mobile", "13800000000");

        MvcResult created = mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(admin))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201))
                .andExpect(jsonPath("$.data.id").exists())
                .andReturn();
        int id = dataId(created);

        mockMvc.perform(delete("/api/students/" + id).session(admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/students/" + id).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
    }

    @Test
    void studentCreateValidationFailsForInvalidBody() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", "");
        body.put("password", "123456");
        body.put("clazzId", 1);
        body.put("sex", "X");
        body.put("mobile", "123");

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));
    }

    @Test
    void creatingDuplicateClazzNameReturnsConflict() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(post("/api/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clazzBody("软件一班")))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
    }

    @Test
    void mergeClazzMovesStudentsToTarget() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = String.valueOf(System.nanoTime());
        int sourceId = createClazz(admin, "API合并源" + suffix);
        int targetId = createClazz(admin, "API合并目标" + suffix);
        int studentId = createStudent(admin, "apiMergeStu" + suffix, sourceId);

        mockMvc.perform(post("/api/classes/" + sourceId + "/merge")
                        .param("targetId", String.valueOf(targetId))
                        .session(admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/students/" + studentId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.clazzId").value(targetId));

        mockMvc.perform(get("/api/classes/" + sourceId).session(admin))
                .andExpect(status().isNotFound());
    }

    @Test
    void scoreCreateUpdatesSelectedCourseAndRejectsDuplicate() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        Map<String, Object> pair = jdbcTemplate.queryForMap(
                "select s.id as student_id, c.id as course_id "
                        + "from s_student s cross join s_course c "
                        + "left join s_score sc on sc.student_id = s.id and sc.course_id = c.id "
                        + "where sc.id is null limit 1");
        int studentId = ((Number) pair.get("student_id")).intValue();
        int courseId = ((Number) pair.get("course_id")).intValue();

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("studentId", studentId);
        body.put("courseId", courseId);
        body.put("score", 88);
        body.put("remark", "集成测试录入");

        mockMvc.perform(post("/api/scores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(admin))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201));

        Integer selected = jdbcTemplate.queryForObject(
                "select count(*) from s_selected_course where student_id = ? and course_id = ?",
                Integer.class, studentId, courseId);
        assertEquals(Integer.valueOf(1), selected);

        Integer selectedCount = jdbcTemplate.queryForObject(
                "select count(*) from s_selected_course where course_id = ?",
                Integer.class, courseId);
        Integer selectedNum = jdbcTemplate.queryForObject(
                "select selected_num from s_course where id = ?", Integer.class, courseId);
        assertEquals(selectedCount, selectedNum);

        mockMvc.perform(post("/api/scores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
    }

    @Test
    void teacherDetailReturnsTitleEducationAndHeadClazz() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/api/teachers/18").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.title").value("教授"))
                .andExpect(jsonPath("$.data.education").value("博士"))
                .andExpect(jsonPath("$.data.headClazzName").value(not(emptyString())));
    }

    @Test
    void teacherCreateRejectsTitleOutsideDictionary() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(post("/api/teachers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                teacherBody("apiBadTitle" + System.nanoTime(), "院士", "博士")))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));
    }

    @Test
    void teacherCreatePersistsTitleEducationAndHeadClazzLifecycle() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = String.valueOf(System.nanoTime());

        MvcResult created = mockMvc.perform(post("/api/teachers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                teacherBody("apiTeacher" + suffix, "讲师", "硕士")))
                        .session(admin))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201))
                .andExpect(jsonPath("$.data.title").value("讲师"))
                .andExpect(jsonPath("$.data.education").value("硕士"))
                .andReturn();
        int teacherId = dataId(created);

        int firstClazzId = createClazz(admin, "API班主任甲" + suffix);
        int secondClazzId = createClazz(admin, "API班主任乙" + suffix);

        mockMvc.perform(put("/api/teachers/" + teacherId + "/head-class")
                        .param("clazzId", String.valueOf(firstClazzId))
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.headClazzId").value(firstClazzId));

        mockMvc.perform(put("/api/teachers/" + teacherId + "/head-class")
                        .param("clazzId", String.valueOf(secondClazzId))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));

        mockMvc.perform(delete("/api/teachers/" + teacherId + "/head-class").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.headClazzId").value(nullValue()));
    }

    @Test
    void assignHeadClazzRejectsMissingTeacherAndStudentRole() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int clazzId = createClazz(admin, "API班主任丙" + System.nanoTime());

        mockMvc.perform(put("/api/teachers/999999/head-class")
                        .param("clazzId", String.valueOf(clazzId))
                        .session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));

        MockHttpSession student = login("张三纷", "123456", "2");
        mockMvc.perform(put("/api/teachers/9/head-class")
                        .param("clazzId", String.valueOf(clazzId))
                        .session(student))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
    }

    @Test
    void clazzCreateRejectsTeacherAlreadyHeadingAnotherClazz() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        Map<String, Object> body = clazzBody("API班主任冲突" + System.nanoTime(), 18);
        mockMvc.perform(post("/api/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
    }

    @Test
    void clazzUpdateKeepsOwnHeadTeacherButRejectsDuplicateAssignment() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = String.valueOf(System.nanoTime());
        String firstName = "API班主任戊" + suffix;
        int firstId = createClazz(admin, firstName);

        mockMvc.perform(put("/api/classes/" + firstId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clazzBody(firstName, 19)))
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.headTeacherId").value(19));

        mockMvc.perform(put("/api/classes/" + firstId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clazzBody(firstName, 19)))
                        .session(admin))
                .andExpect(status().isOk());

        String secondName = "API班主任己" + suffix;
        int secondId = createClazz(admin, secondName);
        mockMvc.perform(put("/api/classes/" + secondId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clazzBody(secondName, 19)))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
    }

    @Test
    void clazzHeadTeacherMustBelongToSameCollege() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        // 班级属于软件学院（1），教师 20 属于数学学院（3），跨学院不可担任班主任
        Map<String, Object> body = clazzBody("API跨学院班主任" + System.nanoTime(), 20);

        mockMvc.perform(post("/api/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
    }

    private Map<String, Object> teacherBody(String username, String title, String education) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", username);
        body.put("password", "123456");
        body.put("collegeId", 1);
        body.put("sex", "男");
        body.put("title", title);
        body.put("education", education);
        return body;
    }

    private MockHttpSession login(String username, String password, String type) throws Exception {
        MockHttpSession session = new MockHttpSession();
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginBody(username, password, type)))
                        .session(session))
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

    private Map<String, Object> clazzBody(String name) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("name", name);
        body.put("info", "集成测试班级");
        body.put("collegeId", 1);
        return body;
    }

    private Map<String, Object> clazzBody(String name, Integer headTeacherId) {
        Map<String, Object> body = clazzBody(name);
        body.put("headTeacherId", headTeacherId);
        return body;
    }

    private int createClazz(MockHttpSession session, String name) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clazzBody(name)))
                        .session(session))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201))
                .andExpect(jsonPath("$.data.id").exists())
                .andReturn();
        return dataId(result);
    }

    private int createStudent(MockHttpSession session, String username, int clazzId) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", username);
        body.put("password", "123456");
        body.put("clazzId", clazzId);
        body.put("sex", "男");

        MvcResult result = mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body))
                        .session(session))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201))
                .andExpect(jsonPath("$.data.id").exists())
                .andReturn();
        return dataId(result);
    }

    private int dataId(MvcResult result) throws Exception {
        String content = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(content).path("data").path("id").asInt();
    }
}
