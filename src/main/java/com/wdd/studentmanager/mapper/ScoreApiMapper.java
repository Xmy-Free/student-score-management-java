package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.api.score.vo.ScoreVO;
import com.wdd.studentmanager.domain.Score;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

/**
 * 成绩 REST 接口专用 Mapper。
 */
public interface ScoreApiMapper {

    List<ScoreVO> queryPage(@Param("studentId") Integer studentId,
                            @Param("courseId") Integer courseId,
                            @Param("minScore") BigDecimal minScore,
                            @Param("maxScore") BigDecimal maxScore,
                            @Param("offset") long offset,
                            @Param("size") int size);

    long queryCount(@Param("studentId") Integer studentId,
                    @Param("courseId") Integer courseId,
                    @Param("minScore") BigDecimal minScore,
                    @Param("maxScore") BigDecimal maxScore);

    ScoreVO findById(@Param("id") Integer id);

    int countStudentById(@Param("id") Integer id);

    int countCourseById(@Param("id") Integer id);

    int countByStudentAndCourse(@Param("studentId") Integer studentId,
                                @Param("courseId") Integer courseId,
                                @Param("excludeId") Integer excludeId);

    int countSelectedCourse(@Param("studentId") Integer studentId,
                            @Param("courseId") Integer courseId);

    int insertSelectedCourse(@Param("studentId") Integer studentId,
                             @Param("courseId") Integer courseId);

    int deleteSelectedCourse(@Param("studentId") Integer studentId,
                             @Param("courseId") Integer courseId);

    int refreshCourseSelectedNum(@Param("courseId") Integer courseId);

    int insertScore(Score score);

    int updateScore(Score score);

    int deleteScore(@Param("id") Integer id);
}
