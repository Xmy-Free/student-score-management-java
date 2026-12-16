package com.wdd.studentmanager.api.course.service;

import com.wdd.studentmanager.api.course.dto.CourseCreateRequest;
import com.wdd.studentmanager.api.course.dto.CourseUpdateRequest;
import com.wdd.studentmanager.api.course.vo.CourseVO;
import com.wdd.studentmanager.common.PageResult;

/**
 * 课程模块 REST 接口服务。
 */
public interface CourseApiService {

    PageResult<CourseVO> page(int page, int size, String name, Integer teacherId);

    CourseVO detail(Integer id);

    CourseVO create(CourseCreateRequest request);

    CourseVO update(Integer id, CourseUpdateRequest request);

    void delete(Integer id);
}
