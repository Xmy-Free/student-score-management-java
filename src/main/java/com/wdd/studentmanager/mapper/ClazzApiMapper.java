package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.api.clazz.vo.ClazzVO;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 班级 REST 模块 Mapper。
 *
 * <p>列表与详情使用手写 XML 关联 s_college、s_student、s_teacher，
 * 一次查询带出学院名称、班主任姓名与班级人数。</p>
 */
public interface ClazzApiMapper {

    List<ClazzVO> selectPage(@Param("name") String name,
                             @Param("collegeId") Integer collegeId,
                             @Param("offset") long offset,
                             @Param("limit") int limit);

    long countPage(@Param("name") String name,
                   @Param("collegeId") Integer collegeId);

    ClazzVO selectById(@Param("id") Integer id);

    long countByName(@Param("name") String name,
                     @Param("excludeId") Integer excludeId);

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

    int deleteClazzBatch(@Param("ids") List<Integer> ids);

    int clearHeadTeacher(@Param("clazzId") Integer clazzId);

    int updateHeadTeacher(@Param("clazzId") Integer clazzId,
                          @Param("headTeacherId") Integer headTeacherId);

    int moveStudents(@Param("sourceId") Integer sourceId,
                     @Param("targetId") Integer targetId);
}
