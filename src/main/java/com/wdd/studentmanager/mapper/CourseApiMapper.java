package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.api.course.vo.CourseVO;
import com.wdd.studentmanager.domain.Course;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 课程模块 REST 接口专用 Mapper。
 */
public interface CourseApiMapper {

    List<CourseVO> queryPage(@Param("name") String name,
                             @Param("teacherId") Integer teacherId,
                             @Param("offset") long offset,
                             @Param("size") int size);

    long countCourses(@Param("name") String name,
                      @Param("teacherId") Integer teacherId);

    CourseVO findById(@Param("id") Integer id);

    int countTeacherById(@Param("teacherId") Integer teacherId);

    int countByNameExcludingId(@Param("name") String name,
                               @Param("excludeId") Integer excludeId);

    int countSelectedByCourseId(@Param("courseId") Integer courseId);

    int insertCourse(Course course);

    int updateCourse(Course course);

    int deleteCourseById(@Param("id") Integer id);

    int deleteScoresByCourseId(@Param("courseId") Integer courseId);

    int deleteAttendanceByCourseId(@Param("courseId") Integer courseId);

    int deleteSelectedCoursesByCourseId(@Param("courseId") Integer courseId);
}
