package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.domain.Clazz;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

/**
 * @Classname ClazzMapper
 * @Description 班级数据访问接口
 * @Date 2019/6/24 20:09
 * @Created by WDD
 */
public interface ClazzMapper {
    List<Clazz> queryList(Map<String, Object> paramMap);

    Integer queryCount(Map<String, Object> paramMap);

    int addClazz(Clazz clazz);

    int deleteClazz(List<Integer> ids);

    int editClazz(Clazz clazz);

    Clazz findByName(String clazzName);

    int countCollegeById(Integer collegeId);

    /** 统计该教师是否属于指定学院（用于校验班主任与班级同学院） */
    int countTeacherInCollege(@Param("teacherId") Integer teacherId,
                              @Param("collegeId") Integer collegeId);

    /** 统计该教师是否已担任其他班级的班主任 */
    int countByHeadTeacher(@Param("teacherId") Integer teacherId,
                           @Param("excludeClazzId") Integer excludeClazzId);
}
