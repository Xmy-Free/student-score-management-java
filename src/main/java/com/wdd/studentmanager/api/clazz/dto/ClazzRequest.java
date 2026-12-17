package com.wdd.studentmanager.api.clazz.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 班级新增 / 修改请求。
 *
 * <p>字段约束与 s_clazz 表结构保持一致：名称必填且不超过 32 字符，
 * 简介不超过 128 字符，所属学院必填，班主任可选。</p>
 */
public class ClazzRequest {

    @NotBlank(message = "班级名称不能为空")
    @Size(max = 32, message = "班级名称长度不能超过32")
    private String name;

    @Size(max = 128, message = "班级简介长度不能超过128")
    private String info;

    @NotNull(message = "所属学院不能为空")
    private Integer collegeId;

    /**
     * 班主任教师 id，可选；填写时必须是本学院教师且未带其他班级。
     */
    private Integer headTeacherId;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getInfo() {
        return info;
    }

    public void setInfo(String info) {
        this.info = info;
    }

    public Integer getCollegeId() {
        return collegeId;
    }

    public void setCollegeId(Integer collegeId) {
        this.collegeId = collegeId;
    }

    public Integer getHeadTeacherId() {
        return headTeacherId;
    }

    public void setHeadTeacherId(Integer headTeacherId) {
        this.headTeacherId = headTeacherId;
    }
}
