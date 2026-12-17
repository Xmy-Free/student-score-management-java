package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.api.clazz.vo.ClazzVO;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 班级 REST API 专用 Mapper，手写 XML 关联统计班级人数。
 */
public interface ClazzApiMapper {

    List<ClazzVO> selectPage(@Param("name") String name,
                             @Param("offset") long offset,
                             @Param("limit") int limit);

    long countPage(@Param("name") String name);

    ClazzVO selectById(@Param("id") Integer id);

    long countByName(@Param("name") String name, @Param("excludeId") Integer excludeId);

    long countStudents(@Param("clazzId") Integer clazzId);

    long countCollegeById(@Param("collegeId") Integer collegeId);

    long countTeacherInCollege(@Param("teacherId") Integer teacherId,
                               @Param("collegeId") Integer collegeId);

    long countByHeadTeacher(@Param("headTeacherId") Integer headTeacherId,
                            @Param("excludeId") Integer excludeId);

    int insertClazz(ClazzVO clazz);

    int updateClazz(@Param("id") Integer id,
                    @Param("name") String name,
                    @Param("info") String info,
                    @Param("collegeId") Integer collegeId,
                    @Param("headTeacherId") Integer headTeacherId);

    int deleteClazz(@Param("id") Integer id);

    int clearHeadTeacher(@Param("clazzId") Integer clazzId);

    int updateHeadTeacher(@Param("clazzId") Integer clazzId,
                          @Param("headTeacherId") Integer headTeacherId);

    int moveStudents(@Param("sourceId") Integer sourceId,
                     @Param("targetId") Integer targetId);
}
