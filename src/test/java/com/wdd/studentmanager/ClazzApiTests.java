package com.wdd.studentmanager;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wdd.studentmanager.common.ClazzDetailCache;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 班级模块回归测试：详情缓存命中/失效、合并业务规则、权限矩阵与参数校验。
 *
 * <p>测试方法整体事务回滚；缓存使用 test profile 的 Caffeine，
 * 因此可以直接断言 clazzDetail 命名空间中的 key 是否存在。</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("班级模块接口回归")
class ClazzApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CacheManager cacheManager;

    @Test
    @DisplayName("班级详情首次查询写缓存，修改后缓存失效并返回新值")
    void clazzDetailIsCachedAndEvictedAfterUpdate() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        String originalName = "缓存班级" + suffix;
        String updatedName = "缓存班级改" + suffix;
        int id = createClazz(admin, originalName, 1, null);

        mockMvc.perform(get("/api/classes/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value(originalName));
        assertNotNull(cache().get(id), "详情查询后应写入 clazzDetail 缓存");

        mockMvc.perform(put("/api/classes/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(clazzBody(updatedName, 1, null)))
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value(updatedName));
        assertNull(cache().get(id), "修改班级后应驱逐对应缓存");

        mockMvc.perform(get("/api/classes/" + id).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value(updatedName));
    }

    @Test
    @DisplayName("学生新增与删除后班级详情缓存失效")
    void studentWritesEvictClazzDetailCache() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int clazzId = createClazz(admin, "缓存人数班级" + suffix(), 1, null);

        mockMvc.perform(get("/api/classes/" + clazzId).session(admin))
                .andExpect(status().isOk());
        assertNotNull(cache().get(clazzId));

        int studentId = createStudent(admin, "cacheStu" + suffix(), clazzId);
        assertNull(cache().get(clazzId), "新增学生后班级人数变化，应驱逐缓存");

        mockMvc.perform(get("/api/classes/" + clazzId).session(admin))
                .andExpect(status().isOk());
        assertNotNull(cache().get(clazzId));

        mockMvc.perform(delete("/api/students/" + studentId).session(admin))
                .andExpect(status().isNoContent());
        assertNull(cache().get(clazzId), "删除学生后班级人数变化，应驱逐缓存");
    }

    @Test
    @DisplayName("设置班主任后班级详情缓存失效")
    void teacherHeadClazzChangeEvictsClazzDetailCache() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        int clazzId = createClazz(admin, "缓存班主任班级" + suffix, 1, null);
        int teacherId = createTeacher(admin, "cacheTeacher" + suffix, 1);

        mockMvc.perform(get("/api/classes/" + clazzId).session(admin))
                .andExpect(status().isOk());
        assertNotNull(cache().get(clazzId));

        mockMvc.perform(put("/api/teachers/" + teacherId + "/head-class")
                        .param("clazzId", String.valueOf(clazzId))
                        .session(admin))
                .andExpect(status().isOk());
        assertNull(cache().get(clazzId), "班主任变化后应驱逐缓存");

        mockMvc.perform(get("/api/classes/" + clazzId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.headTeacherId").value(teacherId));
    }

    @Test
    @DisplayName("合并不同学院的班级返回 409")
    void mergeRejectsDifferentColleges() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        int sourceId = createClazz(admin, "跨院源" + suffix, 1, null);
        int targetId = createClazz(admin, "跨院目标" + suffix, 3, null);

        mockMvc.perform(post("/api/classes/" + sourceId + "/merge")
                        .param("targetId", String.valueOf(targetId))
                        .session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
    }

    @Test
    @DisplayName("合并时目标班级没有班主任则迁移源班级班主任")
    void mergeTransfersSourceHeadTeacher() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        String teacherName = "迁移班主任" + suffix;
        int teacherId = createTeacher(admin, teacherName, 1);
        int sourceId = createClazz(admin, "迁移源" + suffix, 1, teacherId);
        int targetId = createClazz(admin, "迁移目标" + suffix, 1, null);

        mockMvc.perform(post("/api/classes/" + sourceId + "/merge")
                        .param("targetId", String.valueOf(targetId))
                        .session(admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/classes/" + targetId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.headTeacherId").value(teacherId))
                .andExpect(jsonPath("$.data.headTeacherName").value(teacherName));
        mockMvc.perform(get("/api/classes/" + sourceId).session(admin))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("合并时两边都有班主任则保留目标班主任")
    void mergeKeepsTargetHeadTeacher() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        int sourceTeacherId = createTeacher(admin, "源班主任" + suffix, 1);
        int targetTeacherId = createTeacher(admin, "目标班主任" + suffix, 1);
        int sourceId = createClazz(admin, "保留源" + suffix, 1, sourceTeacherId);
        int targetId = createClazz(admin, "保留目标" + suffix, 1, targetTeacherId);

        mockMvc.perform(post("/api/classes/" + sourceId + "/merge")
                        .param("targetId", String.valueOf(targetId))
                        .session(admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/classes/" + targetId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.headTeacherId").value(targetTeacherId));
        // 源班主任随源班级一起释放，不再带任何班级
        mockMvc.perform(get("/api/teachers/" + sourceTeacherId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.headClazzId").value(nullValue()));
    }

    @Test
    @DisplayName("班级接口权限：未登录 401、学生 403、教师删除 403")
    void permissionMatrix() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        int clazzId = createClazz(admin, "权限班级" + suffix(), 1, null);

        mockMvc.perform(get("/api/classes"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));

        MockHttpSession student = login("张三纷", "123456", "2");
        mockMvc.perform(get("/api/classes").session(student))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));

        MockHttpSession teacher = login("张三", "123456", "3");
        mockMvc.perform(get("/api/classes").session(teacher))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/api/classes/" + clazzId).session(teacher))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(403));
    }

    @Test
    @DisplayName("班级名称为空返回 400 并给出字段级错误")
    void blankNameReturnsBadRequest() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        Map<String, Object> body = clazzBody("   ", 1, null);

        mockMvc.perform(post("/api/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(body))
                        .session(admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400))
                .andExpect(jsonPath("$.data.name").exists());
    }

    @Test
    @DisplayName("班级下存在学生时删除返回 409")
    void deleteClazzWithStudentsReturnsConflict() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        int clazzId = createClazz(admin, "有学生班级" + suffix, 1, null);
        createStudent(admin, "deleteConflictStu" + suffix, clazzId);

        mockMvc.perform(delete("/api/classes/" + clazzId).session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value(409));
    }

    @Test
    @DisplayName("旧版页面修改班级后同样驱逐详情缓存")
    void legacyClazzUpdateEvictsCache() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        int id = createClazz(admin, "旧版缓存" + suffix, 1, null);

        mockMvc.perform(get("/api/classes/" + id).session(admin))
                .andExpect(status().isOk());
        assertNotNull(cache().get(id));

        mockMvc.perform(post("/clazz/editClazz")
                        .param("id", String.valueOf(id))
                        .param("name", "旧版缓存改" + suffix)
                        .param("info", "legacy")
                        .param("collegeId", "1")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
        assertNull(cache().get(id), "旧版页面写接口也应驱逐 clazzDetail 缓存");
    }

    @Test
    @DisplayName("超大页码不会整型溢出，size 会被限制在 100 以内")
    void pageBoundariesAreSafe() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");

        mockMvc.perform(get("/api/classes")
                        .param("page", String.valueOf(Integer.MAX_VALUE))
                        .param("size", "100")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.records").isEmpty());

        mockMvc.perform(get("/api/classes")
                        .param("page", "1")
                        .param("size", "1000")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.size").value(100));
    }

    @Test
    @DisplayName("旧版页面新增或修改为重名时返回可读提示")
    void legacyDuplicateNameReturnsReadableMessage() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        String firstName = "旧版重名甲" + suffix;
        String secondName = "旧版重名乙" + suffix;
        createClazz(admin, firstName, 1, null);
        int secondId = createClazz(admin, secondName, 1, null);

        // 新增重名
        mockMvc.perform(post("/clazz/addClazz")
                        .param("name", firstName)
                        .param("info", "dup")
                        .param("collegeId", "1")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("班级名称已存在"));

        // 修改为重名
        mockMvc.perform(post("/clazz/editClazz")
                        .param("id", String.valueOf(secondId))
                        .param("name", firstName)
                        .param("info", "dup")
                        .param("collegeId", "1")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("班级名称已存在"));
    }

    @Test
    @DisplayName("REST 新增与修改会去除简介首尾空格")
    void createAndUpdateTrimInfo() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String suffix = suffix();
        String name = "简介空格" + suffix;
        Map<String, Object> spaced = new LinkedHashMap<>();
        spaced.put("name", name);
        spaced.put("info", "  首尾空格  ");
        spaced.put("collegeId", 1);
        MvcResult result = mockMvc.perform(post("/api/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(spaced))
                        .session(admin))
                .andExpect(status().isCreated())
                .andReturn();
        int id = dataId(result);
        try {
            mockMvc.perform(get("/api/classes/" + id).session(admin))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.info").value("首尾空格"));

            // 纯空格简介 trim 后存为空串，不再原样入库
            Map<String, Object> blank = new LinkedHashMap<>();
            blank.put("name", name);
            blank.put("info", "   ");
            blank.put("collegeId", 1);
            mockMvc.perform(put("/api/classes/" + id)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json(blank))
                            .session(admin))
                    .andExpect(status().isOk());

            mockMvc.perform(get("/api/classes/" + id).session(admin))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.info").value(""));
        } finally {
            mockMvc.perform(delete("/api/classes/" + id).session(admin))
                    .andExpect(status().isNoContent());
        }
    }

    @Test
    @DisplayName("名称搜索按下划线与百分号字面匹配而不是通配符")
    void searchEscapesLikeWildcards() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        String name = "通配_W" + suffix();

        long before = total(admin, "_");
        int id = createClazz(admin, name, 1, null);
        try {
            // 下划线只命中字面包含下划线的班级
            mockMvc.perform(get("/api/classes").param("name", "_").session(admin))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.total").value(before + 1));

            // 百分号按字面匹配，不再等价于查询全部
            mockMvc.perform(get("/api/classes").param("name", "%").session(admin))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.total").value(0));
        } finally {
            mockMvc.perform(delete("/api/classes/" + id).session(admin))
                    .andExpect(status().isNoContent());
        }
    }

    @Test
    @DisplayName("旧版删除未选择班级时返回可读提示而不是异常")
    void legacyDeleteWithoutIdsFailsGracefully() throws Exception {
        MockHttpSession admin = login("admin", "123456", "1");
        mockMvc.perform(post("/clazz/deleteClazz").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("请选择要删除的班级"));
    }

    private long total(MockHttpSession session, String keyword) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/classes")
                        .param("name", keyword == null ? "" : keyword)
                        .session(session))
                .andExpect(status().isOk())
                .andReturn();
        String content = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(content).path("data").path("total").asLong();
    }

    private Cache cache() {
        Cache cache = cacheManager.getCache(ClazzDetailCache.CACHE_NAME);
        assertNotNull(cache, "clazzDetail 缓存应已创建");
        return cache;
    }

    private String suffix() {
        return String.valueOf(System.nanoTime());
    }

    private String json(Object body) throws Exception {
        return objectMapper.writeValueAsString(body);
    }

    private MockHttpSession login(String username, String password, String type) throws Exception {
        MockHttpSession session = new MockHttpSession();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", username);
        body.put("password", password);
        body.put("type", type);
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(body))
                        .session(session))
                .andExpect(status().isOk());
        return session;
    }

    private Map<String, Object> clazzBody(String name, int collegeId, Integer headTeacherId) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("name", name);
        body.put("info", "班级接口测试");
        body.put("collegeId", collegeId);
        body.put("headTeacherId", headTeacherId);
        return body;
    }

    private Map<String, Object> teacherBody(String username, int collegeId) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("username", username);
        body.put("password", "123456");
        body.put("collegeId", collegeId);
        body.put("sex", "男");
        return body;
    }

    private int createClazz(MockHttpSession session, String name, int collegeId, Integer headTeacherId)
            throws Exception {
        MvcResult result = mockMvc.perform(post("/api/classes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(clazzBody(name, collegeId, headTeacherId)))
                        .session(session))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(201))
                .andReturn();
        return dataId(result);
    }

    private int createTeacher(MockHttpSession session, String username, int collegeId) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/teachers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(teacherBody(username, collegeId)))
                        .session(session))
                .andExpect(status().isCreated())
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
                        .content(json(body))
                        .session(session))
                .andExpect(status().isCreated())
                .andReturn();
        return dataId(result);
    }

    private int dataId(MvcResult result) throws Exception {
        String content = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readTree(content).path("data").path("id").asInt();
    }
}
