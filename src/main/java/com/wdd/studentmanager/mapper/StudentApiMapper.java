package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.api.student.vo.StudentVO;
import com.wdd.studentmanager.domain.Student;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 学生模块 REST 接口专用 Mapper。
 */
@Mapper
public interface StudentApiMapper {

    List<StudentVO> selectPage(@Param("name") String name,
                               @Param("clazzId") Integer clazzId,
                               @Param("offset") int offset,
                               @Param("size") int size);

    long countPage(@Param("name") String name, @Param("clazzId") Integer clazzId);

    StudentVO selectById(@Param("id") Integer id);

    int countClazzById(@Param("clazzId") Integer clazzId);

    int countBySn(@Param("sn") String sn);

    int insertStudent(Student student);

    int updateStudent(Student student);

    int deleteScoresByStudentId(@Param("studentId") Integer studentId);

    int deleteSelectedCoursesByStudentId(@Param("studentId") Integer studentId);

    int refreshAllSelectedNum();

    int deleteStudentById(@Param("id") Integer id);
}
