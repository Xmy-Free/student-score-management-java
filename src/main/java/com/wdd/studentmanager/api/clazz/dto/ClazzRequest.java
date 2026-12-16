package com.wdd.studentmanager.api.clazz.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * 班级创建/更新请求。
 */
public class ClazzRequest {

    @NotBlank(message = "班级名称不能为空")
    @Size(max = 32, message = "班级名称长度不能超过32")
    private String name;

    @Size(max = 128, message = "班级简介长度不能超过128")
    private String info;

    /**
     * 班主任教师 id，可选；填写时必须指向已存在的教师。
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

    public Integer getHeadTeacherId() {
        return headTeacherId;
    }

    public void setHeadTeacherId(Integer headTeacherId) {
        this.headTeacherId = headTeacherId;
    }
}
