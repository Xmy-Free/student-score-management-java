package com.wdd.studentmanager.api.student.service;

import com.wdd.studentmanager.api.student.dto.StudentCreateRequest;
import com.wdd.studentmanager.api.student.dto.StudentUpdateRequest;
import com.wdd.studentmanager.api.student.vo.StudentVO;
import com.wdd.studentmanager.common.PageResult;

/**
 * 学生模块 REST 接口服务。
 */
public interface StudentApiService {

    PageResult<StudentVO> page(int page, int size, String name, Integer clazzId);

    StudentVO getById(Integer id);

    StudentVO create(StudentCreateRequest request);

    StudentVO update(Integer id, StudentUpdateRequest request);

    void delete(Integer id);
}
