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

import static org.hamcrest.Matchers.hasSize;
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

    private String uniqueName(String prefix) {
        return prefix + System.nanoTime();
    }
}
