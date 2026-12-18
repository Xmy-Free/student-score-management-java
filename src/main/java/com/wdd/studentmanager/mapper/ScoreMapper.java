package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.domain.Score;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

/**
 * @Classname ScoreMapper
 * @Description 成绩数据访问接口
 * @Date 2019/7/3 11:47
 * @Created by WDD
 */
public interface ScoreMapper {
    List<Score> queryList(Map<String, Object> paramMap);

    Integer queryCount(Map<String, Object> paramMap);

    int addScore(Score score);

    Score isScore(Score score);

    /** 修改成绩时检查除当前记录外是否已存在同一学生-课程组合 */
    Score isScoreExcludeId(Score score);

    int editScore(Score score);

    int deleteScore(Integer id);

    List<Score> getAll(Score score);

    /** 导入成绩时按学生姓名/课程名称查找 id，查不到返回 null */
    Integer findStudentIdByName(@Param("username") String username);

    Integer findCourseIdByName(@Param("name") String name);

    /** 成绩录入后同步选课记录与课程已选人数 */
    int countSelectedCourse(@Param("studentId") Integer studentId, @Param("courseId") Integer courseId);

    int insertSelectedCourse(@Param("studentId") Integer studentId, @Param("courseId") Integer courseId);

    int refreshCourseSelectedNum(@Param("courseId") Integer courseId);
}
