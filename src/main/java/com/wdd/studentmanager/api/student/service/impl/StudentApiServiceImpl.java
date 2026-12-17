package com.wdd.studentmanager.api.student.service.impl;

import com.wdd.studentmanager.api.student.dto.StudentCreateRequest;
import com.wdd.studentmanager.api.student.dto.StudentUpdateRequest;
import com.wdd.studentmanager.api.student.service.StudentApiService;
import com.wdd.studentmanager.api.student.vo.StudentVO;
import com.wdd.studentmanager.common.BusinessException;
import com.wdd.studentmanager.common.ClazzDetailCache;
import com.wdd.studentmanager.common.CourseDetailCache;
import com.wdd.studentmanager.common.ErrorCode;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.domain.Student;
import com.wdd.studentmanager.mapper.StudentApiMapper;
import com.wdd.studentmanager.util.SnGenerateUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

/**
 * 学生模块 REST 接口服务实现。
 */
@Service
@Transactional
public class StudentApiServiceImpl implements StudentApiService {

    private final StudentApiMapper studentApiMapper;
    private final CourseDetailCache courseDetailCache;
    private final ClazzDetailCache clazzDetailCache;

    public StudentApiServiceImpl(StudentApiMapper studentApiMapper,
                                 CourseDetailCache courseDetailCache,
                                 ClazzDetailCache clazzDetailCache) {
        this.studentApiMapper = studentApiMapper;
        this.courseDetailCache = courseDetailCache;
        this.clazzDetailCache = clazzDetailCache;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResult<StudentVO> page(int page, int size, String name, Integer clazzId) {
        int safePage = page < 1 ? 1 : page;
        int safeSize = size < 1 ? 10 : Math.min(size, 100);
        String keyword = (name == null || name.isBlank()) ? null : name.trim();

        long total = studentApiMapper.countPage(keyword, clazzId);
        List<StudentVO> records = total == 0
                ? Collections.emptyList()
                : studentApiMapper.selectPage(keyword, clazzId, (safePage - 1) * safeSize, safeSize);
        return new PageResult<>(records, total, safePage, safeSize);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentVO getById(Integer id) {
        StudentVO vo = studentApiMapper.selectById(id);
        if (vo == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "学生不存在");
        }
        return vo;
    }

    @Override
    public StudentVO create(StudentCreateRequest request) {
        assertClazzExists(request.getClazzId());

        String sn = SnGenerateUtil.generateSn(request.getClazzId());
        if (studentApiMapper.countBySn(sn) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "学号已存在");
        }

        Student student = new Student();
        student.setSn(sn);
        student.setUsername(request.getUsername());
        student.setPassword(request.getPassword());
        student.setClazzId(request.getClazzId());
        student.setSex(request.getSex());
        student.setMobile(request.getMobile());
        student.setQq(request.getQq());
        student.setPhoto(request.getPhoto());
        studentApiMapper.insertStudent(student);
        // 班级人数发生变化，失效对应班级的详情缓存
        clazzDetailCache.evict(request.getClazzId());

        return getById(student.getId());
    }

    @Override
    public StudentVO update(Integer id, StudentUpdateRequest request) {
        StudentVO existing = studentApiMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "学生不存在");
        }
        assertClazzExists(request.getClazzId());

        Student student = new Student();
        student.setId(id);
        student.setUsername(request.getUsername());
        student.setClazzId(request.getClazzId());
        student.setSex(request.getSex());
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            student.setPassword(request.getPassword());
        }
        student.setMobile(request.getMobile());
        student.setQq(request.getQq());
        student.setPhoto(request.getPhoto());
        studentApiMapper.updateStudent(student);
        // 转班时原班级与新班级的人数都发生变化
        clazzDetailCache.evict(existing.getClazzId());
        clazzDetailCache.evict(request.getClazzId());

        return getById(id);
    }

    @Override
    public void delete(Integer id) {
        StudentVO existing = studentApiMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "学生不存在");
        }
        // 同一事务内按外键依赖顺序删除，任一步失败整体回滚
        studentApiMapper.deleteScoresByStudentId(id);
        studentApiMapper.deleteSelectedCoursesByStudentId(id);
        studentApiMapper.refreshAllSelectedNum();
        courseDetailCache.evictAll();
        studentApiMapper.deleteStudentById(id);
        clazzDetailCache.evict(existing.getClazzId());
    }

    private void assertClazzExists(Integer clazzId) {
        if (clazzId == null || studentApiMapper.countClazzById(clazzId) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "班级不存在");
        }
    }
}
