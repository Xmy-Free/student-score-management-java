package com.wdd.studentmanager;

import com.wdd.studentmanager.util.Const;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 个人中心页面回归测试：管理员、学生、教师三种角色都能正常渲染。
 * 教师不再属于固定班级，页面应展示所属学院与班主任班级。
 */
@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("个人中心页面回归")
class PersonalViewTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("管理员个人中心可打开")
    void adminCanOpenPersonalCenter() throws Exception {
        mockMvc.perform(get("/system/personalView").session(login("admin", "123456", "1")))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("data-usertype=\"1\"")));
    }

    @Test
    @DisplayName("学生个人中心可打开并标记为学生角色")
    void studentCanOpenPersonalCenter() throws Exception {
        mockMvc.perform(get("/system/personalView").session(login("张三纷", "123456", "2")))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("data-usertype=\"2\"")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("所属班级")));
    }

    @Test
    @DisplayName("教师个人中心可打开并展示所属学院与班主任班级")
    void teacherCanOpenPersonalCenterWithCollegeAndHeadClazz() throws Exception {
        mockMvc.perform(get("/system/personalView").session(login("张三", "123456", "3")))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("data-usertype=\"3\"")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("所属学院")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("数学学院")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("班主任班级")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("数学一班")));
    }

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
}
