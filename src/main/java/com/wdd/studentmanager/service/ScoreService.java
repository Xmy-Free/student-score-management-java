package com.wdd.studentmanager.service;

import com.wdd.studentmanager.domain.Score;
import com.wdd.studentmanager.util.PageBean;

import java.util.List;
import java.util.Map;

/**
 * @Classname ScoreService
 * @Description 成绩管理业务接口
 * @Date 2019/7/3 11:45
 * @Created by WDD
 */
public interface ScoreService {
    PageBean<Score> queryPage(Map<String, Object> paramMap);

    boolean isScore(Score score);

    /** 是否存在除当前成绩记录外的重复学生-课程组合 */
    boolean isScoreExcludeSelf(Score score);

    int addScore(Score score);

    int editScore(Score score);

    int deleteScore(Integer id);

    List<Score> getAll(Score score);

    Integer findStudentIdByName(String username);

    Integer findCourseIdByName(String name);
}
