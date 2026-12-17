package com.wdd.studentmanager.api.teacher.service.impl;

import com.wdd.studentmanager.api.teacher.dto.TeacherCreateRequest;
import com.wdd.studentmanager.api.teacher.dto.TeacherUpdateRequest;
import com.wdd.studentmanager.api.teacher.service.TeacherApiService;
import com.wdd.studentmanager.api.teacher.vo.TeacherVO;
import com.wdd.studentmanager.common.BusinessException;
import com.wdd.studentmanager.common.ClazzDetailCache;
import com.wdd.studentmanager.common.CourseDetailCache;
import com.wdd.studentmanager.common.ErrorCode;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.domain.Teacher;
import com.wdd.studentmanager.mapper.TeacherApiMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

/**
 * 教师 REST 接口服务实现。
 */
@Service
public class TeacherApiServiceImpl implements TeacherApiService {

    /** 职称字典 */
    private static final Set<String> TITLES = Set.of("助教", "讲师", "副教授", "教授");
    /** 学历字典 */
    private static final Set<String> EDUCATIONS = Set.of("专科", "本科", "硕士", "博士");

    private final TeacherApiMapper teacherApiMapper;
    private final CourseDetailCache courseDetailCache;
    private final ClazzDetailCache clazzDetailCache;

    public TeacherApiServiceImpl(TeacherApiMapper teacherApiMapper,
                                 CourseDetailCache courseDetailCache,
                                 ClazzDetailCache clazzDetailCache) {
        this.teacherApiMapper = teacherApiMapper;
        this.courseDetailCache = courseDetailCache;
        this.clazzDetailCache = clazzDetailCache;
    }

    @Override
    public PageResult<TeacherVO> page(int page, int size, String name, Integer collegeId) {
        int safePage = page < 1 ? 1 : page;
        int safeSize = size < 1 ? 10 : Math.min(size, 100);
        String keyword = name == null ? null : name.trim();
        long total = teacherApiMapper.countPage(keyword, collegeId);
        List<TeacherVO> records = teacherApiMapper.queryPage(keyword, collegeId, (safePage - 1) * safeSize, safeSize);
        return new PageResult<>(records, total, safePage, safeSize);
    }

    @Override
    public TeacherVO detail(int id) {
        TeacherVO teacher = teacherApiMapper.findVOById(id);
        if (teacher == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "教师不存在");
        }
        return teacher;
    }

    @Override
    public TeacherVO create(TeacherCreateRequest request) {
        if (teacherApiMapper.countCollegeById(request.getCollegeId()) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "所属学院不存在");
        }
        String sn = "T" + System.currentTimeMillis();
        if (teacherApiMapper.countBySn(sn) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "工号已存在，请重试");
        }
        Teacher teacher = new Teacher();
        teacher.setSn(sn);
        teacher.setUsername(request.getUsername());
        teacher.setPassword(request.getPassword());
        teacher.setCollegeId(request.getCollegeId());
        teacher.setSex(request.getSex());
        teacher.setMobile(request.getMobile());
        teacher.setQq(request.getQq());
        teacher.setTitle(checkTitle(request.getTitle()));
        teacher.setEducation(checkEducation(request.getEducation()));
        teacher.setPhoto(request.getPhoto());
        teacherApiMapper.insertTeacher(teacher);
        return teacherApiMapper.findVOById(teacher.getId());
    }

    @Override
    public TeacherVO update(int id, TeacherUpdateRequest request) {
        if (teacherApiMapper.findVOById(id) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "教师不存在");
        }
        if (teacherApiMapper.countCollegeById(request.getCollegeId()) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "所属学院不存在");
        }
        Teacher teacher = new Teacher();
        teacher.setId(id);
        teacher.setUsername(request.getUsername());
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            teacher.setPassword(request.getPassword());
        }
        teacher.setCollegeId(request.getCollegeId());
        teacher.setSex(request.getSex());
        teacher.setMobile(request.getMobile());
        teacher.setQq(request.getQq());
        teacher.setTitle(checkTitle(request.getTitle()));
        teacher.setEducation(checkEducation(request.getEducation()));
        teacher.setPhoto(request.getPhoto());
        teacherApiMapper.updateTeacher(teacher);
        // 教师姓名等信息会出现在班级详情的 headTeacherName 中
        clazzDetailCache.evict(teacherApiMapper.findHeadClazzIdByTeacherId(id));
        return teacherApiMapper.findVOById(id);
    }

    @Override
    @Transactional
    public void delete(int id, boolean force) {
        if (teacherApiMapper.findVOById(id) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "教师不存在");
        }
        Integer headClazzId = teacherApiMapper.findHeadClazzIdByTeacherId(id);
        if (teacherApiMapper.countCourseByTeacherId(id) > 0) {
            if (!force) {
                throw new BusinessException(ErrorCode.CONFLICT, "该教师存在授课课程，请先转移或使用 force=true");
            }
            teacherApiMapper.deleteScoresByTeacherId(id);
            teacherApiMapper.deleteSelectedCourseByTeacherId(id);
            teacherApiMapper.deleteAttendanceByTeacherId(id);
            teacherApiMapper.deleteCoursesByTeacherId(id);
            courseDetailCache.evictAll();
        }
        teacherApiMapper.deleteTeacherById(id);
        // 外键 ON DELETE SET NULL 会清空班主任字段，缓存需要同步失效
        clazzDetailCache.evict(headClazzId);
    }

    @Override
    @Transactional
    public TeacherVO assignHeadClazz(int id, int clazzId) {
        if (teacherApiMapper.findVOById(id) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "教师不存在");
        }
        Integer clazzCollegeId = teacherApiMapper.findCollegeIdByClazzId(clazzId);
        if (clazzCollegeId == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "班级不存在");
        }
        Integer teacherCollegeId = teacherApiMapper.findCollegeIdByTeacherId(id);
        if (teacherCollegeId == null || !teacherCollegeId.equals(clazzCollegeId)) {
            throw new BusinessException(ErrorCode.CONFLICT, "班主任必须与班级属于同一学院");
        }
        Integer currentClazzId = teacherApiMapper.findHeadClazzIdByTeacherId(id);
        if (currentClazzId != null && currentClazzId != clazzId) {
            throw new BusinessException(ErrorCode.CONFLICT, "该教师已担任其他班级的班主任，一名教师只能带一个班级");
        }
        Integer currentHeadTeacherId = teacherApiMapper.findHeadTeacherIdByClazzId(clazzId);
        if (currentHeadTeacherId != null && currentHeadTeacherId != id) {
            throw new BusinessException(ErrorCode.CONFLICT, "该班级已有班主任，请先解除原班主任");
        }
        teacherApiMapper.assignHeadTeacher(clazzId, id);
        clazzDetailCache.evict(clazzId);
        return teacherApiMapper.findVOById(id);
    }

    @Override
    @Transactional
    public TeacherVO clearHeadClazz(int id) {
        if (teacherApiMapper.findVOById(id) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "教师不存在");
        }
        Integer clazzId = teacherApiMapper.findHeadClazzIdByTeacherId(id);
        teacherApiMapper.clearHeadTeacherByTeacherId(id);
        clazzDetailCache.evict(clazzId);
        return teacherApiMapper.findVOById(id);
    }

    /**
     * 校验职称：空值放行，非空时必须是字典内的取值。
     */
    private String checkTitle(String title) {
        String value = title == null ? null : title.trim();
        if (value == null || value.isEmpty()) {
            return null;
        }
        if (!TITLES.contains(value)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "职称只能为助教、讲师、副教授或教授");
        }
        return value;
    }

    /**
     * 校验学历：空值放行，非空时必须是字典内的取值。
     */
    private String checkEducation(String education) {
        String value = education == null ? null : education.trim();
        if (value == null || value.isEmpty()) {
            return null;
        }
        if (!EDUCATIONS.contains(value)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "学历只能为专科、本科、硕士或博士");
        }
        return value;
    }
}
