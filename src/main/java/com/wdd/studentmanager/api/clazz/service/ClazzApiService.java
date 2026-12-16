package com.wdd.studentmanager.api.clazz.service;

import com.wdd.studentmanager.api.clazz.dto.ClazzRequest;
import com.wdd.studentmanager.api.clazz.vo.ClazzVO;
import com.wdd.studentmanager.common.PageResult;

/**
 * 班级 REST API 服务。
 */
public interface ClazzApiService {

    PageResult<ClazzVO> page(int page, int size, String name);

    ClazzVO detail(Integer id);

    ClazzVO create(ClazzRequest request);

    ClazzVO update(Integer id, ClazzRequest request);

    void delete(Integer id);

    void merge(Integer sourceId, Integer targetId);
}
