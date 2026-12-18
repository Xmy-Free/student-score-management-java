package com.wdd.studentmanager.api.score.service.impl;

import com.wdd.studentmanager.api.score.dto.ScoreCreateRequest;
import com.wdd.studentmanager.api.score.dto.ScoreUpdateRequest;
import com.wdd.studentmanager.api.score.service.ScoreApiService;
import com.wdd.studentmanager.api.score.vo.ScoreVO;
import com.wdd.studentmanager.common.BusinessException;
import com.wdd.studentmanager.common.CourseDetailCache;
import com.wdd.studentmanager.common.ErrorCode;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.domain.Score;
import com.wdd.studentmanager.mapper.ScoreApiMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * 成绩 REST 服务实现。
 */
@Service
public class ScoreApiServiceImpl implements ScoreApiService {

    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final int MAX_PAGE_SIZE = 100;
    private static final BigDecimal MIN_SCORE = BigDecimal.ZERO;
    private static final BigDecimal MAX_SCORE = BigDecimal.valueOf(100);

    private final ScoreApiMapper scoreApiMapper;
    private final CourseDetailCache courseDetailCache;

    public ScoreApiServiceImpl(ScoreApiMapper scoreApiMapper, CourseDetailCache courseDetailCache) {
        this.scoreApiMapper = scoreApiMapper;
        this.courseDetailCache = courseDetailCache;
    }

    @Override
    public PageResult<ScoreVO> page(int page, int size, Integer studentId, Integer courseId,
                                    BigDecimal minScore, BigDecimal maxScore) {
        validateScoreRange(minScore, maxScore);
        int safePage = page < 1 ? 1 : page;
        int safeSize = size < 1 ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);
        long total = scoreApiMapper.queryCount(studentId, courseId, minScore, maxScore);
        List<ScoreVO> records = scoreApiMapper.queryPage(studentId, courseId, minScore, maxScore,
                (long) (safePage - 1) * safeSize, safeSize);
        return new PageResult<>(records, total, safePage, safeSize);
    }

    /** 分数区间筛选参数必须落在 0–100 内，且最低分不得大于最高分 */
    private void validateScoreRange(BigDecimal minScore, BigDecimal maxScore) {
        if (minScore != null && (minScore.compareTo(MIN_SCORE) < 0 || minScore.compareTo(MAX_SCORE) > 0)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "最低分必须在 0 到 100 之间");
        }
        if (maxScore != null && (maxScore.compareTo(MIN_SCORE) < 0 || maxScore.compareTo(MAX_SCORE) > 0)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "最高分必须在 0 到 100 之间");
        }
        if (minScore != null && maxScore != null && minScore.compareTo(maxScore) > 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "最低分不能大于最高分");
        }
    }

    @Override
    public ScoreVO detail(Integer id, String role, Long currentUserId) {
        ScoreVO score = scoreApiMapper.findById(id);
        if (score == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "成绩记录不存在");
        }
        if ("2".equals(role) && (currentUserId == null
                || score.getStudentId() == null
                || currentUserId.longValue() != score.getStudentId().longValue())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "只能查看自己的成绩");
        }
        return score;
    }

    @Override
    @Transactional
    public ScoreVO create(ScoreCreateRequest request) {
        assertStudentExists(request.getStudentId());
        assertCourseExists(request.getCourseId());
        if (scoreApiMapper.countByStudentAndCourse(request.getStudentId(), request.getCourseId(), null) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "该学生该课程成绩已录入，请勿重复录入");
        }
        if (scoreApiMapper.countSelectedCourse(request.getStudentId(), request.getCourseId()) == 0) {
            scoreApiMapper.insertSelectedCourse(request.getStudentId(), request.getCourseId());
        }
        scoreApiMapper.refreshCourseSelectedNum(request.getCourseId());
        courseDetailCache.evict(request.getCourseId());

        Score score = new Score();
        score.setStudentId(request.getStudentId());
        score.setCourseId(request.getCourseId());
        score.setScore(request.getScore().doubleValue());
        score.setRemark(request.getRemark());
        scoreApiMapper.insertScore(score);
        return scoreApiMapper.findById(score.getId());
    }

    @Override
    @Transactional
    public ScoreVO update(Integer id, ScoreUpdateRequest request) {
        ScoreVO current = scoreApiMapper.findById(id);
        if (current == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "成绩记录不存在");
        }
        assertStudentExists(request.getStudentId());
        assertCourseExists(request.getCourseId());
        if (scoreApiMapper.countByStudentAndCourse(request.getStudentId(), request.getCourseId(), id) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "该学生该课程成绩已录入，请勿重复录入");
        }

        Score score = new Score();
        score.setId(id);
        score.setStudentId(request.getStudentId());
        score.setCourseId(request.getCourseId());
        score.setScore(request.getScore().doubleValue());
        score.setRemark(request.getRemark());
        scoreApiMapper.updateScore(score);

        // 学生或课程变更时同步选课关系与课程已选人数，避免孤儿选课
        if (!current.getStudentId().equals(request.getStudentId())
                || !current.getCourseId().equals(request.getCourseId())) {
            detachSelectedCourseIfEmpty(current.getStudentId(), current.getCourseId());
            ensureSelectedCourse(request.getStudentId(), request.getCourseId());
        }
        // 修改成绩可能变更课程，旧课程与新课程的详情缓存都要失效
        courseDetailCache.evict(current.getCourseId());
        courseDetailCache.evict(request.getCourseId());
        return scoreApiMapper.findById(id);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        ScoreVO current = scoreApiMapper.findById(id);
        if (current == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "成绩记录不存在");
        }
        scoreApiMapper.deleteScore(id);
        detachSelectedCourseIfEmpty(current.getStudentId(), current.getCourseId());
        courseDetailCache.evict(current.getCourseId());
    }

    /** 该学生该课程已无任何成绩时，清理选课关系并刷新课程已选人数 */
    private void detachSelectedCourseIfEmpty(Integer studentId, Integer courseId) {
        if (scoreApiMapper.countByStudentAndCourse(studentId, courseId, null) == 0
                && scoreApiMapper.countSelectedCourse(studentId, courseId) > 0) {
            scoreApiMapper.deleteSelectedCourse(studentId, courseId);
            scoreApiMapper.refreshCourseSelectedNum(courseId);
        }
    }

    private void ensureSelectedCourse(Integer studentId, Integer courseId) {
        if (scoreApiMapper.countSelectedCourse(studentId, courseId) == 0) {
            scoreApiMapper.insertSelectedCourse(studentId, courseId);
            scoreApiMapper.refreshCourseSelectedNum(courseId);
        }
    }

    private void assertStudentExists(Integer studentId) {
        if (studentId == null || scoreApiMapper.countStudentById(studentId) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "学生不存在");
        }
    }

    private void assertCourseExists(Integer courseId) {
        if (courseId == null || scoreApiMapper.countCourseById(courseId) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "课程不存在");
        }
    }
}
