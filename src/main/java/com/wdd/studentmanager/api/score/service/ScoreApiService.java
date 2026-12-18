package com.wdd.studentmanager.api.score.service;

import com.wdd.studentmanager.api.score.dto.ScoreCreateRequest;
import com.wdd.studentmanager.api.score.dto.ScoreUpdateRequest;
import com.wdd.studentmanager.api.score.vo.ScoreVO;
import com.wdd.studentmanager.common.PageResult;

import java.math.BigDecimal;

/**
 * 成绩 REST 服务。
 */
public interface ScoreApiService {

    /** 不带分数区间筛选的分页查询，保留给内部调用方使用 */
    default PageResult<ScoreVO> page(int page, int size, Integer studentId, Integer courseId) {
        return page(page, size, studentId, courseId, null, null);
    }

    PageResult<ScoreVO> page(int page, int size, Integer studentId, Integer courseId,
                             BigDecimal minScore, BigDecimal maxScore);

    ScoreVO detail(Integer id, String role, Long currentUserId);

    ScoreVO create(ScoreCreateRequest request);

    ScoreVO update(Integer id, ScoreUpdateRequest request);

    void delete(Integer id);
}
