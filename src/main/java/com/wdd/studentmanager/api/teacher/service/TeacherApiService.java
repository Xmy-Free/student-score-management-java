package com.wdd.studentmanager.api.teacher.service;

import com.wdd.studentmanager.api.teacher.dto.TeacherCreateRequest;
import com.wdd.studentmanager.api.teacher.dto.TeacherUpdateRequest;
import com.wdd.studentmanager.api.teacher.vo.TeacherVO;
import com.wdd.studentmanager.common.PageResult;

/**
 * 教师 REST 接口服务。
 */
public interface TeacherApiService {

    PageResult<TeacherVO> page(int page, int size, String name, Integer collegeId);

    TeacherVO detail(int id);

    TeacherVO create(TeacherCreateRequest request);

    TeacherVO update(int id, TeacherUpdateRequest request);

    void delete(int id, boolean force);

    TeacherVO assignHeadClazz(int id, int clazzId);

    TeacherVO clearHeadClazz(int id);
}
