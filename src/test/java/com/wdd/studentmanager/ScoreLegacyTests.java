package com.wdd.studentmanager;

import com.wdd.studentmanager.util.Const;
import org.apache.poi.xssf.usermodel.XSSFRow;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 传统页面成绩接口回归测试：导出文件名、Excel 导入的逐行校验与容错、
 * 录入/修改接口的分值范围校验。
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("成绩管理页面接口回归")
class ScoreLegacyTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    @DisplayName("导出成绩文件名使用课程 ID，导出内容包含学生、课程与成绩")
    void exportScoreUsesCourseIdInFileName() throws Exception {
        MockHttpSession admin = loginAdmin();

        MvcResult result = mockMvc.perform(get("/score/exportScore")
                        .param("studentId", "4").param("courseId", "2").session(admin))
                .andExpect(status().isOk())
                .andReturn();

        String disposition = result.getResponse().getHeader("Content-Disposition");
        assertNotNull(disposition);
        assertTrue(disposition.contains("score_list_sid_4_cid_2.xls"), "实际文件名：" + disposition);

        try (XSSFWorkbook workbook = new XSSFWorkbook(
                new ByteArrayInputStream(result.getResponse().getContentAsByteArray()))) {
            XSSFSheet sheet = workbook.getSheetAt(0);
            assertEquals("学生", sheet.getRow(0).getCell(0).getStringCellValue());
            XSSFRow first = sheet.getRow(1);
            assertNotNull(first);
            assertEquals("王麻子", first.getCell(0).getStringCellValue());
            assertEquals("大学数学", first.getCell(1).getStringCellValue());
            assertEquals("中等", first.getCell(3).getStringCellValue());
        }
    }

    @Test
    @DisplayName("导入成绩：合法行入库，空行跳过，缺列/越界/非数字/不存在/重复行逐行提示")
    void importScoreValidatesRowsAndSkipsBlankRows() throws Exception {
        MockHttpSession admin = loginAdmin();
        String suffix = String.valueOf(System.nanoTime());
        String studentName = "导入学生" + suffix;
        String courseName = "导入课程" + suffix;

        jdbcTemplate.update("INSERT INTO s_student(sn, username, password, clazz_id, sex) VALUES (?,?,?,?,?)",
                "IMP" + suffix, studentName, "123456", 1, "男");
        jdbcTemplate.update("INSERT INTO s_course(name, teacher_id, course_date, selected_num, max_num, info) "
                + "VALUES (?,?,?,?,?,?)", courseName, 9, "周一1-2节", 0, 50, "导入测试课程");
        Integer studentId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_student WHERE username = ?", Integer.class, studentName);
        Integer courseId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_course WHERE name = ?", Integer.class, courseName);

        MockMultipartFile file = new MockMultipartFile("importScore", "scores.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                buildImportWorkbook(studentName, courseName));

        MvcResult result = mockMvc.perform(multipart("/score/importScore").file(file).session(admin))
                .andExpect(status().isOk())
                .andReturn();
        String body = result.getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertTrue(body.contains("成功录入1条成绩信息"), body);
        assertTrue(body.contains("第3行学生缺失"), body);
        assertTrue(body.contains("第4行成绩必须在 0 到 100 之间"), body);
        assertTrue(body.contains("第5行成绩格式不正确"), body);
        assertTrue(body.contains("第6行学生不存在"), body);
        assertTrue(body.contains("第7行课程不存在"), body);
        assertTrue(body.contains("第8行已录入，不重复录入"), body);

        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_score WHERE student_id = ? AND course_id = ?",
                Integer.class, studentId, courseId);
        assertEquals(Integer.valueOf(1), count);
        Double score = jdbcTemplate.queryForObject(
                "SELECT score FROM s_score WHERE student_id = ? AND course_id = ?",
                Double.class, studentId, courseId);
        assertEquals(88.5, score, 0.001);
        String remark = jdbcTemplate.queryForObject(
                "SELECT remark FROM s_score WHERE student_id = ? AND course_id = ?",
                String.class, studentId, courseId);
        assertEquals("Excel 导入", remark);
        Integer selected = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE student_id = ? AND course_id = ?",
                Integer.class, studentId, courseId);
        assertEquals(Integer.valueOf(1), selected);
        Integer selectedCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE course_id = ?", Integer.class, courseId);
        Integer selectedNum = jdbcTemplate.queryForObject(
                "SELECT selected_num FROM s_course WHERE id = ?", Integer.class, courseId);
        assertEquals(selectedCount, selectedNum);
    }

    @Test
    @DisplayName("传统录入成绩同步补选课并刷新课程已选人数")
    void legacyAddScoreSyncsSelectedCourseAndSelectedNum() throws Exception {
        MockHttpSession admin = loginAdmin();
        Map<String, Object> pair = jdbcTemplate.queryForMap(
                "SELECT s.id AS student_id, c.id AS course_id FROM s_student s CROSS JOIN s_course c "
                        + "LEFT JOIN s_score sc ON sc.student_id = s.id AND sc.course_id = c.id "
                        + "LEFT JOIN s_selected_course sel ON sel.student_id = s.id AND sel.course_id = c.id "
                        + "WHERE sc.id IS NULL AND sel.id IS NULL ORDER BY s.id, c.id LIMIT 1");
        int studentId = ((Number) pair.get("student_id")).intValue();
        int courseId = ((Number) pair.get("course_id")).intValue();

        mockMvc.perform(post("/score/addScore")
                        .param("studentId", String.valueOf(studentId))
                        .param("courseId", String.valueOf(courseId))
                        .param("score", "77.5").param("remark", "传统录入")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        Integer selected = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE student_id = ? AND course_id = ?",
                Integer.class, studentId, courseId);
        assertEquals(Integer.valueOf(1), selected);
        Integer selectedCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM s_selected_course WHERE course_id = ?", Integer.class, courseId);
        Integer selectedNum = jdbcTemplate.queryForObject(
                "SELECT selected_num FROM s_course WHERE id = ?", Integer.class, courseId);
        assertEquals(selectedCount, selectedNum);
    }

    @Test
    @DisplayName("导入非 Excel 文件返回可读错误信息，不抛出 500")
    void importInvalidFileReturnsReadableMessage() throws Exception {
        MockHttpSession admin = loginAdmin();
        MockMultipartFile file = new MockMultipartFile("importScore", "bad.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "not an excel file".getBytes(StandardCharsets.UTF_8));

        MvcResult result = mockMvc.perform(multipart("/score/importScore").file(file).session(admin))
                .andExpect(status().isOk())
                .andReturn();
        String body = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertTrue(body.contains("上传错误"), body);
    }

    @Test
    @DisplayName("传统录入与修改接口拒绝越界分数，合法修改正常保存")
    void legacyScoreAddAndEditValidateInput() throws Exception {
        MockHttpSession admin = loginAdmin();

        mockMvc.perform(post("/score/addScore")
                        .param("studentId", "4").param("courseId", "2")
                        .param("score", "101").param("remark", "越界")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("成绩必须在 0 到 100 之间"));

        Integer scoreId = jdbcTemplate.queryForObject(
                "SELECT id FROM s_score WHERE student_id = 4 AND course_id = 2", Integer.class);
        assertNotNull(scoreId);

        mockMvc.perform(post("/score/editScore")
                        .param("id", String.valueOf(scoreId))
                        .param("studentId", "4").param("courseId", "2")
                        .param("score", "-1").param("remark", "越界")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("成绩必须在 0 到 100 之间"));

        Double unchanged = jdbcTemplate.queryForObject(
                "SELECT score FROM s_score WHERE id = ?", Double.class, scoreId);
        assertEquals(78.0, unchanged, 0.001);

        mockMvc.perform(post("/score/editScore")
                        .param("id", String.valueOf(scoreId))
                        .param("studentId", "4").param("courseId", "2")
                        .param("score", "95.5").param("remark", "合法修改")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        Double updated = jdbcTemplate.queryForObject(
                "SELECT score FROM s_score WHERE id = ?", Double.class, scoreId);
        assertEquals(95.5, updated, 0.001);
    }

    @Test
    @DisplayName("传统修改接口拒绝把成绩改成已存在的学生-课程组合")
    void legacyEditRejectsDuplicateStudentCourse() throws Exception {
        MockHttpSession admin = loginAdmin();
        Integer studentId = jdbcTemplate.queryForObject(
                "SELECT student_id FROM s_score GROUP BY student_id HAVING COUNT(*) >= 2 LIMIT 1",
                Integer.class);
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id, course_id FROM s_score WHERE student_id = ? ORDER BY id LIMIT 2", studentId);
        int scoreId = ((Number) rows.get(0).get("id")).intValue();
        int originalCourseId = ((Number) rows.get(0).get("course_id")).intValue();
        int otherCourseId = ((Number) rows.get(1).get("course_id")).intValue();

        mockMvc.perform(post("/score/editScore")
                        .param("id", String.valueOf(scoreId))
                        .param("studentId", String.valueOf(studentId))
                        .param("courseId", String.valueOf(otherCourseId))
                        .param("score", "88").param("remark", "重复组合")
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("已录入，请勿重复录入！"));

        Integer courseIdInDb = jdbcTemplate.queryForObject(
                "SELECT course_id FROM s_score WHERE id = ?", Integer.class, scoreId);
        assertEquals(originalCourseId, courseIdInDb.intValue());
    }

    // ==================== 工具方法 ====================

    private MockHttpSession loginAdmin() throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute(Const.CODE, "abcd");
        mockMvc.perform(post("/system/login")
                        .param("username", "admin")
                        .param("password", "123456")
                        .param("code", "abcd")
                        .param("type", "1")
                        .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
        return session;
    }

    private byte[] buildImportWorkbook(String studentName, String courseName) throws Exception {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            XSSFSheet sheet = workbook.createSheet("成绩");
            XSSFRow header = sheet.createRow(0);
            header.createCell(0).setCellValue("学生");
            header.createCell(1).setCellValue("课程");
            header.createCell(2).setCellValue("成绩");
            header.createCell(3).setCellValue("备注");

            XSSFRow valid = sheet.createRow(1);
            valid.createCell(0).setCellValue(studentName);
            valid.createCell(1).setCellValue(courseName);
            valid.createCell(2).setCellValue(88.5);
            valid.createCell(3).setCellValue("Excel 导入");

            sheet.createRow(2); // 空行应被跳过

            XSSFRow missingStudent = sheet.createRow(3);
            missingStudent.createCell(1).setCellValue(courseName);
            missingStudent.createCell(2).setCellValue(90);

            XSSFRow outOfRange = sheet.createRow(4);
            outOfRange.createCell(0).setCellValue(studentName);
            outOfRange.createCell(1).setCellValue(courseName);
            outOfRange.createCell(2).setCellValue(120);

            XSSFRow textScore = sheet.createRow(5);
            textScore.createCell(0).setCellValue(studentName);
            textScore.createCell(1).setCellValue(courseName);
            textScore.createCell(2).setCellValue("不是数字");

            XSSFRow unknownStudent = sheet.createRow(6);
            unknownStudent.createCell(0).setCellValue("不存在的学生" + System.nanoTime());
            unknownStudent.createCell(1).setCellValue(courseName);
            unknownStudent.createCell(2).setCellValue(70);

            XSSFRow unknownCourse = sheet.createRow(7);
            unknownCourse.createCell(0).setCellValue(studentName);
            unknownCourse.createCell(1).setCellValue("不存在的课程" + System.nanoTime());
            unknownCourse.createCell(2).setCellValue(70);

            XSSFRow duplicate = sheet.createRow(8);
            duplicate.createCell(0).setCellValue(studentName);
            duplicate.createCell(1).setCellValue(courseName);
            duplicate.createCell(2).setCellValue(88.5);
            duplicate.createCell(3).setCellValue("重复");

            workbook.write(output);
            return output.toByteArray();
        }
    }
}
