package com.wdd.studentmanager.api.course.service.impl;

import com.wdd.studentmanager.api.course.dto.CourseCreateRequest;
import com.wdd.studentmanager.api.course.dto.CourseUpdateRequest;
import com.wdd.studentmanager.api.course.service.CourseApiService;
import com.wdd.studentmanager.api.course.vo.CourseVO;
import com.wdd.studentmanager.common.BusinessException;
import com.wdd.studentmanager.common.CourseDetailCache;
import com.wdd.studentmanager.common.ErrorCode;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.domain.Course;
import com.wdd.studentmanager.mapper.CourseApiMapper;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

/**
 * 课程模块 REST 接口服务实现。
 */
@Service
public class CourseApiServiceImpl implements CourseApiService {

    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final int MAX_PAGE_SIZE = 100;

    private final CourseApiMapper courseApiMapper;
    private final CourseDetailCache courseDetailCache;

    public CourseApiServiceImpl(CourseApiMapper courseApiMapper, CourseDetailCache courseDetailCache) {
        this.courseApiMapper = courseApiMapper;
        this.courseDetailCache = courseDetailCache;
    }

    @Override
    public PageResult<CourseVO> page(int page, int size, String name, Integer teacherId) {
        int currentPage = page < 1 ? 1 : page;
        int pageSize = size < 1 ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);
        long offset = (long) (currentPage - 1) * pageSize;
        String keyword = (name == null || name.isBlank()) ? null : name.trim();

        long total = courseApiMapper.countCourses(keyword, teacherId);
        List<CourseVO> records = total == 0 || offset >= total
                ? Collections.emptyList()
                : courseApiMapper.queryPage(keyword, teacherId, offset, pageSize);
        return new PageResult<>(records, total, currentPage, pageSize);
    }

    @Override
    @Cacheable(cacheNames = CourseDetailCache.CACHE_NAME, key = "#id")
    public CourseVO detail(Integer id) {
        CourseVO course = courseApiMapper.findById(id);
        if (course == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "课程不存在");
        }
        return course;
    }

    @Override
    public CourseVO create(CourseCreateRequest request) {
        validateTeacher(request.getTeacherId());
        validateNameUnique(request.getName(), null);

        Course course = new Course();
        course.setName(request.getName().trim());
        course.setTeacherId(request.getTeacherId());
        course.setCourseDate(trimToNull(request.getCourseDate()));
        course.setMaxNum(request.getMaxNum());
        course.setInfo(trimToNull(request.getInfo()));
        try {
            courseApiMapper.insertCourse(course);
        } catch (DuplicateKeyException ex) {
            // 并发创建同名课程时由数据库唯一约束兜底
            throw new BusinessException(ErrorCode.CONFLICT, "课程名称已存在");
        }
        return courseApiMapper.findById(course.getId());
    }

    @Override
    @Transactional
    public CourseVO update(Integer id, CourseUpdateRequest request) {
        CourseVO current = courseApiMapper.findById(id);
        if (current == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "课程不存在");
        }
        validateTeacher(request.getTeacherId());
        validateNameUnique(request.getName(), id);
        // 以选课关系表的实际人数为准，避免冗余 selected_num 漂移导致容量校验失真
        int actualSelected = courseApiMapper.countSelectedByCourseId(id);
        if (request.getMaxNum() < actualSelected) {
            throw new BusinessException(ErrorCode.CONFLICT,
                    "课程最大人数不能小于当前已选人数(" + actualSelected + ")");
        }

        Course course = new Course();
        course.setId(id);
        course.setName(request.getName().trim());
        course.setTeacherId(request.getTeacherId());
        course.setCourseDate(trimToNull(request.getCourseDate()));
        course.setSelectedNum(actualSelected);
        course.setMaxNum(request.getMaxNum());
        course.setInfo(trimToNull(request.getInfo()));
        try {
            courseApiMapper.updateCourse(course);
        } catch (DuplicateKeyException ex) {
            // 并发改名撞上其他课程名称时由数据库唯一约束兜底
            throw new BusinessException(ErrorCode.CONFLICT, "课程名称已存在");
        }
        courseDetailCache.evict(id);
        return courseApiMapper.findById(id);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        if (courseApiMapper.findById(id) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "课程不存在");
        }
        // 按外键依赖顺序清理：考勤/成绩/选课均引用 s_course.id
        courseApiMapper.deleteAttendanceByCourseId(id);
        courseApiMapper.deleteScoresByCourseId(id);
        courseApiMapper.deleteSelectedCoursesByCourseId(id);
        courseApiMapper.deleteCourseById(id);
        courseDetailCache.evict(id);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private void validateTeacher(Integer teacherId) {
        if (courseApiMapper.countTeacherById(teacherId) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "授课教师不存在");
        }
    }

    private void validateNameUnique(String name, Integer excludeId) {
        if (courseApiMapper.countByNameExcludingId(name.trim(), excludeId) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "课程名称已存在");
        }
    }
}
