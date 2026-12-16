package com.wdd.studentmanager.api.score.service;

import com.wdd.studentmanager.api.score.dto.ScoreCreateRequest;
import com.wdd.studentmanager.api.score.dto.ScoreUpdateRequest;
import com.wdd.studentmanager.api.score.vo.ScoreVO;
import com.wdd.studentmanager.common.PageResult;

/**
 * 成绩 REST 服务。
 */
public interface ScoreApiService {

    PageResult<ScoreVO> page(int page, int size, Integer studentId, Integer courseId);

    ScoreVO detail(Integer id, String role, Long currentUserId);

    ScoreVO create(ScoreCreateRequest request);

    ScoreVO update(Integer id, ScoreUpdateRequest request);

    void delete(Integer id);
}
