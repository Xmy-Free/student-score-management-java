package com.wdd.studentmanager.api.clazz.service;

import com.wdd.studentmanager.api.clazz.dto.ClazzRequest;
import com.wdd.studentmanager.api.clazz.vo.ClazzVO;
import com.wdd.studentmanager.common.PageResult;

/**
 * 班级 REST 服务。
 */
public interface ClazzApiService {

    /**
     * 分页查询班级，name 为可选的名称模糊条件。
     */
    PageResult<ClazzVO> page(int page, int size, String name);

    /**
     * 查询班级详情，结果写入 clazzDetail 缓存。
     */
    ClazzVO detail(Integer id);

    /**
     * 新增班级，返回落库后的完整视图。
     */
    ClazzVO create(ClazzRequest request);

    /**
     * 修改班级，成功后失效详情缓存。
     */
    ClazzVO update(Integer id, ClazzRequest request);

    /**
     * 删除班级，存在学生时拒绝。
     */
    void delete(Integer id);

    /**
     * 合并班级：迁移学生与班主任后删除源班级。
     */
    void merge(Integer sourceId, Integer targetId);
}
