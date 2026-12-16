package com.wdd.studentmanager.api.course.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 更新课程请求。
 */
public class CourseUpdateRequest {

    @NotBlank(message = "课程名称不能为空")
    @Size(max = 32, message = "课程名称长度不能超过32")
    private String name;

    @NotNull(message = "授课教师不能为空")
    private Integer teacherId;

    @Size(max = 32, message = "上课时间长度不能超过32")
    private String courseDate;

    @NotNull(message = "课程最大人数不能为空")
    @Min(value = 1, message = "课程最大人数不能小于1")
    @Max(value = 200, message = "课程最大人数不能大于200")
    private Integer maxNum;

    @Size(max = 128, message = "课程简介长度不能超过128")
    private String info;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(Integer teacherId) {
        this.teacherId = teacherId;
    }

    public String getCourseDate() {
        return courseDate;
    }

    public void setCourseDate(String courseDate) {
        this.courseDate = courseDate;
    }

    public Integer getMaxNum() {
        return maxNum;
    }

    public void setMaxNum(Integer maxNum) {
        this.maxNum = maxNum;
    }

    public String getInfo() {
        return info;
    }

    public void setInfo(String info) {
        this.info = info;
    }
}
