package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.api.teacher.vo.TeacherVO;
import com.wdd.studentmanager.domain.Teacher;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 教师 REST 接口专用 Mapper。
 */
public interface TeacherApiMapper {

    List<TeacherVO> queryPage(@Param("name") String name,
                              @Param("collegeId") Integer collegeId,
                              @Param("offset") int offset,
                              @Param("size") int size);

    long countPage(@Param("name") String name,
                   @Param("collegeId") Integer collegeId);

    TeacherVO findVOById(@Param("id") int id);

    int countCollegeById(@Param("collegeId") int collegeId);

    Integer findCollegeIdByTeacherId(@Param("teacherId") int teacherId);

    Integer findCollegeIdByClazzId(@Param("clazzId") int clazzId);

    int countBySn(@Param("sn") String sn);

    int insertTeacher(Teacher teacher);

    int updateTeacher(Teacher teacher);

    int countCourseByTeacherId(@Param("teacherId") int teacherId);

    int deleteScoresByTeacherId(@Param("teacherId") int teacherId);

    int deleteSelectedCourseByTeacherId(@Param("teacherId") int teacherId);

    int deleteAttendanceByTeacherId(@Param("teacherId") int teacherId);

    int deleteCoursesByTeacherId(@Param("teacherId") int teacherId);

    int deleteTeacherById(@Param("id") int id);

    Integer findHeadClazzIdByTeacherId(@Param("teacherId") int teacherId);

    Integer findHeadTeacherIdByClazzId(@Param("clazzId") int clazzId);

    int assignHeadTeacher(@Param("clazzId") int clazzId, @Param("teacherId") int teacherId);

    int clearHeadTeacherByTeacherId(@Param("teacherId") int teacherId);
}
