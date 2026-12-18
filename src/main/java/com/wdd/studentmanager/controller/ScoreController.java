package com.wdd.studentmanager.controller;

import com.wdd.studentmanager.domain.Score;
import com.wdd.studentmanager.domain.Student;
import com.wdd.studentmanager.service.ScoreService;
import com.wdd.studentmanager.service.SelectedCourseService;
import com.wdd.studentmanager.util.AjaxResult;
import com.wdd.studentmanager.util.Const;
import com.wdd.studentmanager.util.PageBean;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.xssf.usermodel.XSSFCell;
import org.apache.poi.xssf.usermodel.XSSFRow;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.util.HtmlUtils;

import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.io.InputStream;
import java.net.URLEncoder;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * @Classname ScoreController
 * @Description 成绩控制器
 * @Date 2019/7/3 11:38
 * @Created by WDD
 */
@Controller
@RequestMapping("/score")
public class ScoreController {

    private static final Logger log = LoggerFactory.getLogger(ScoreController.class);

    @Autowired
    private ScoreService scoreService;
    @Autowired
    private SelectedCourseService selectedCourseService;


    @GetMapping("/score_list")
    public String scoreList(){
        return "score/scoreList";
    }


    /**
     * 异步加载成绩数据列表
     * @param page
     * @param rows
     * @param studentid
     * @param courseid
     * @param from
     * @param session
     * @return
     */
    @RequestMapping("/getScoreList")
    @ResponseBody
    public Object getScoreList(@RequestParam(value = "page", defaultValue = "1")Integer page,
                                    @RequestParam(value = "rows", defaultValue = "100")Integer rows,
                                    @RequestParam(value = "studentid", defaultValue = "0")String studentid,
                                    @RequestParam(value = "courseid", defaultValue = "0")String courseid,
                                    String from, HttpSession session){
        Map<String,Object> paramMap = new HashMap();
        paramMap.put("pageno",page);
        paramMap.put("pagesize",rows);
        if(!studentid.equals("0"))  paramMap.put("studentid",studentid);
        if(!courseid.equals("0"))  paramMap.put("courseid",courseid);

        //判断是老师还是学生权限
        Student student = (Student) session.getAttribute(Const.STUDENT);
        if(!StringUtils.isEmpty(student)){
            //是学生权限，只能查询自己的信息
            paramMap.put("studentid",student.getId());
        }
        PageBean<Score> pageBean = scoreService.queryPage(paramMap);
        if(!StringUtils.isEmpty(from) && from.equals("combox")){
            return pageBean.getDatas();
        }else{
            Map<String,Object> result = new HashMap();
            result.put("total",pageBean.getTotalsize());
            result.put("rows",pageBean.getDatas());
            return result;
        }
    }


    /**
     * 添加成绩
     * @param score
     * @return
     */
    @PostMapping("/addScore")
    @ResponseBody
    public AjaxResult addScore(Score score){
        AjaxResult ajaxResult = new AjaxResult();
        String invalid = validateScore(score);
        if(invalid != null){
            ajaxResult.setSuccess(false);
            ajaxResult.setMessage(invalid);
            return ajaxResult;
        }
        //判断是否已录入成绩
        if(scoreService.isScore(score)){
            //true为已签到
            ajaxResult.setSuccess(false);
            ajaxResult.setMessage("已录入，请勿重复录入！");
        }else{
            int count = scoreService.addScore(score);
            if(count > 0){
                //签到成功
                ajaxResult.setSuccess(true);
                ajaxResult.setMessage("录入成功");
            }else{
                ajaxResult.setSuccess(false);
                ajaxResult.setMessage("系统错误，请重新录入");
            }
        }
        return ajaxResult;
    }


    /**
     * 修改学生成绩
     * @param score
     * @return
     */
    @PostMapping("/editScore")
    @ResponseBody
    public AjaxResult editScore(Score score){
        AjaxResult ajaxResult = new AjaxResult();
        String invalid = validateScore(score);
        if(invalid != null){
            ajaxResult.setSuccess(false);
            ajaxResult.setMessage(invalid);
            return ajaxResult;
        }
        if(scoreService.isScoreExcludeSelf(score)){
            ajaxResult.setSuccess(false);
            ajaxResult.setMessage("已录入，请勿重复录入！");
            return ajaxResult;
        }
        try {
            int count = scoreService.editScore(score);
            if(count > 0){
                //签到成功
                ajaxResult.setSuccess(true);
                ajaxResult.setMessage("修改成功");
            }else{
                ajaxResult.setSuccess(false);
                ajaxResult.setMessage("系统错误，请重新修改");
            }
        } catch (Exception e) {
            e.printStackTrace();
            ajaxResult.setSuccess(false);
            ajaxResult.setMessage("系统错误，请重新修改");
        }
        return ajaxResult;
    }

    /**
     * 删除学生成绩
     * @param id
     * @return
     */
    @PostMapping("/deleteScore")
    @ResponseBody
    public AjaxResult deleteScore(Integer id){
        AjaxResult ajaxResult = new AjaxResult();
        try {
            int count = scoreService.deleteScore(id);
            if(count > 0){
                ajaxResult.setSuccess(true);
                ajaxResult.setMessage("删除成功");
            }else{
                ajaxResult.setSuccess(false);
                ajaxResult.setMessage("系统错误，请重新删除");
            }
        } catch (Exception e) {
            e.printStackTrace();
            ajaxResult.setSuccess(false);
            ajaxResult.setMessage("系统错误，请重新删除");
        }
        return ajaxResult;
    }

    /**
     * 导入xlsx表 并存入数据库
     * @param importScore
     * @param response
     */
    @PostMapping("/importScore")
    @ResponseBody
    public void importScore(@RequestParam("importScore") MultipartFile importScore, HttpServletResponse response){
        response.setCharacterEncoding("UTF-8");
        response.setContentType("text/html;charset=UTF-8");
        StringBuilder errorMsg = new StringBuilder();
        int count = 0;
        try (InputStream inputStream = importScore.getInputStream();
             XSSFWorkbook xssfWorkbook = new XSSFWorkbook(inputStream)) {
            XSSFSheet sheetAt = xssfWorkbook.getSheetAt(0);
            DataFormatter formatter = new DataFormatter();
            FormulaEvaluator evaluator = xssfWorkbook.getCreationHelper().createFormulaEvaluator();
            for(int rowNum = 1; rowNum <= sheetAt.getLastRowNum(); rowNum++){
                XSSFRow row = sheetAt.getRow(rowNum); // 获取第rowNum行
                if(isBlankRow(row, formatter, evaluator)){
                    continue; // 跳过整行为空的记录
                }
                String studentName = cellText(row, 0, formatter, evaluator);
                String courseName = cellText(row, 1, formatter, evaluator);
                String scoreText = cellText(row, 2, formatter, evaluator);
                if(studentName.isEmpty()){
                    errorMsg.append("第").append(rowNum).append("行学生缺失！\n");
                    continue;
                }
                if(courseName.isEmpty()){
                    errorMsg.append("第").append(rowNum).append("行课程缺失！\n");
                    continue;
                }
                if(scoreText.isEmpty()){
                    errorMsg.append("第").append(rowNum).append("行成绩缺失！\n");
                    continue;
                }
                Double scoreValue = parseScore(scoreText);
                if(scoreValue == null){
                    errorMsg.append("第").append(rowNum).append("行成绩格式不正确！\n");
                    continue;
                }

                // 将学生、课程转换为 id，查不到时记录错误并继续处理下一行
                Integer studentId = scoreService.findStudentIdByName(studentName);
                if(studentId == null){
                    errorMsg.append("第").append(rowNum).append("行学生不存在：")
                            .append(studentName).append("！\n");
                    continue;
                }
                Integer courseId = scoreService.findCourseIdByName(courseName);
                if(courseId == null){
                    errorMsg.append("第").append(rowNum).append("行课程不存在：")
                            .append(courseName).append("！\n");
                    continue;
                }
                String remark = cellText(row, 3, formatter, evaluator);
                if(remark.isEmpty()){
                    remark = null;
                }

                Score score = new Score();
                score.setStudentId(studentId);
                score.setCourseId(courseId);
                score.setScore(scoreValue);
                score.setRemark(remark);
                String invalid = validateScore(score);
                if(invalid != null){
                    errorMsg.append("第").append(rowNum).append("行").append(invalid).append("！\n");
                    continue;
                }
                if(scoreService.isScore(score)){
                    errorMsg.append("第").append(rowNum).append("行已录入，不重复录入！\n");
                    continue;
                }
                if(scoreService.addScore(score) > 0){
                    count ++ ;
                }else{
                    errorMsg.append("第").append(rowNum).append("行录入失败！\n");
                }
            }
            errorMsg.append("成功录入").append(count).append("条成绩信息！");
            response.getWriter().write("<div id='message'>" + HtmlUtils.htmlEscape(errorMsg.toString()) + "</div>");
        } catch (Exception e) {
            log.warn("导入成绩失败", e);
            try {
                response.getWriter().write("<div id='message'>上传错误：文件格式不正确或无法读取</div>");
            } catch (IOException ex) {
                log.warn("写入导入结果失败", ex);
            }
        }
    }

    /** 判断成绩行是否为空行（学生、课程、成绩、备注四列都为空） */
    private boolean isBlankRow(XSSFRow row, DataFormatter formatter, FormulaEvaluator evaluator) {
        if (row == null) {
            return true;
        }
        for (int column = 0; column < 4; column++) {
            if (!cellText(row, column, formatter, evaluator).isEmpty()) {
                return false;
            }
        }
        return true;
    }

    /** 读取单元格文本，兼容数字、字符串与公式单元格 */
    private String cellText(XSSFRow row, int column, DataFormatter formatter, FormulaEvaluator evaluator) {
        if (row == null) {
            return "";
        }
        XSSFCell cell = row.getCell(column);
        if (cell == null) {
            return "";
        }
        try {
            return formatter.formatCellValue(cell, evaluator).trim();
        } catch (RuntimeException e) {
            // 公式无法计算时退回读取单元格原始内容，避免单行异常中断整个导入
            return formatter.formatCellValue(cell).trim();
        }
    }

    /** 把成绩单元格文本解析为数字，格式非法时返回 null */
    private Double parseScore(String scoreText) {
        try {
            double value = Double.parseDouble(scoreText);
            if (Double.isNaN(value) || Double.isInfinite(value)) {
                return null;
            }
            return value;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /** 校验成绩与备注的业务约束，合法时返回 null */
    private String validateScore(Score score) {
        if (score == null || score.getStudentId() == null || score.getCourseId() == null) {
            return "学生与课程不能为空";
        }
        double value = score.getScore();
        if (Double.isNaN(value) || value < 0 || value > 100) {
            return "成绩必须在 0 到 100 之间";
        }
        if (score.getRemark() != null && score.getRemark().length() > 128) {
            return "备注长度不能超过 128 个字符";
        }
        return null;
    }


    /**
     * 导出xlsx表
     * @param response
     * @param score
     * @param session
     */
    @RequestMapping("/exportScore")
    @ResponseBody
    private void exportScore(HttpServletResponse response,Score score,HttpSession session) {
        //获取当前登录用户类型
        Student student = (Student) session.getAttribute(Const.STUDENT);
        if(!StringUtils.isEmpty(student)){
            //如果是学生，只能查看自己的信息
            score.setStudentId(student.getId());
        }
        try {
            response.setHeader("Content-Disposition", "attachment;filename="+ URLEncoder.encode("score_list_sid_"+score.getStudentId()+"_cid_"+score.getCourseId()+".xls", "UTF-8"));
            response.setHeader("Connection", "close");
            response.setHeader("Content-Type", "application/octet-stream");
            ServletOutputStream outputStream = response.getOutputStream();
            List<Score> scoreList = scoreService.getAll(score);
            XSSFWorkbook xssfWorkbook = new XSSFWorkbook();
            XSSFSheet createSheet = xssfWorkbook.createSheet("成绩列表");
            XSSFRow createRow = createSheet.createRow(0);
            createRow.createCell(0).setCellValue("学生");
            createRow.createCell(1).setCellValue("课程");
            createRow.createCell(2).setCellValue("成绩");
            createRow.createCell(3).setCellValue("备注");
            //实现将数据装入到excel文件中
            int row = 1;
            for( Score s:scoreList){
                createRow = createSheet.createRow(row++);
                createRow.createCell(0).setCellValue(s.getStudentName());
                createRow.createCell(1).setCellValue(s.getCourseName());
                createRow.createCell(2).setCellValue(s.getScore());
                createRow.createCell(3).setCellValue(s.getRemark());
            }
            xssfWorkbook.write(outputStream);
            outputStream.flush();
            outputStream.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }


}
