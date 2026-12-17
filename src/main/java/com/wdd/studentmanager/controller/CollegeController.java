package com.wdd.studentmanager.controller;

import com.wdd.studentmanager.service.CollegeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

/**
 * 学院基础数据接口，供教师与班级页面的学院下拉使用。
 */
@Controller
@RequestMapping("/college")
public class CollegeController {

    @Autowired
    private CollegeService collegeService;

    @PostMapping("/getCollegeList")
    @ResponseBody
    public Object getCollegeList() {
        return collegeService.findAll();
    }
}
