package com.wdd.studentmanager.api.clazz.service.impl;

import com.wdd.studentmanager.api.clazz.dto.ClazzRequest;
import com.wdd.studentmanager.api.clazz.service.ClazzApiService;
import com.wdd.studentmanager.api.clazz.vo.ClazzVO;
import com.wdd.studentmanager.common.BusinessException;
import com.wdd.studentmanager.common.ClazzDetailCache;
import com.wdd.studentmanager.common.ErrorCode;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.mapper.ClazzApiMapper;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

/**
 * 班级 REST API 服务实现。
 */
@Service
public class ClazzApiServiceImpl implements ClazzApiService {

    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 10;
    private static final int MAX_SIZE = 100;

    private final ClazzApiMapper clazzApiMapper;
    private final ClazzDetailCache clazzDetailCache;

    public ClazzApiServiceImpl(ClazzApiMapper clazzApiMapper, ClazzDetailCache clazzDetailCache) {
        this.clazzApiMapper = clazzApiMapper;
        this.clazzDetailCache = clazzDetailCache;
    }

    @Override
    public PageResult<ClazzVO> page(int page, int size, String name) {
        int safePage = page < 1 ? DEFAULT_PAGE : page;
        int safeSize = size < 1 ? DEFAULT_SIZE : Math.min(size, MAX_SIZE);
        String keyword = (name == null || name.trim().isEmpty()) ? null : name.trim();
        // 用 long 计算偏移量，避免超大页码时 int 溢出成负数导致 SQL 报错
        long offset = (long) (safePage - 1) * safeSize;
        long total = clazzApiMapper.countPage(keyword);
        List<ClazzVO> records = total == 0 || offset >= total
                ? Collections.emptyList()
                : clazzApiMapper.selectPage(keyword, offset, safeSize);
        return new PageResult<>(records, total, safePage, safeSize);
    }

    @Override
    @Cacheable(cacheNames = ClazzDetailCache.CACHE_NAME, key = "#id")
    public ClazzVO detail(Integer id) {
        ClazzVO clazz = clazzApiMapper.selectById(id);
        if (clazz == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "班级不存在");
        }
        return clazz;
    }

    @Override
    public ClazzVO create(ClazzRequest request) {
        String name = request.getName().trim();
        ensureNameAvailable(name, null);
        ensureCollegeExists(request.getCollegeId());
        ensureHeadTeacherInCollege(request.getHeadTeacherId(), request.getCollegeId());
        ensureHeadTeacherAvailable(request.getHeadTeacherId(), null);
        ClazzVO clazz = new ClazzVO();
        clazz.setName(name);
        clazz.setInfo(request.getInfo());
        clazz.setCollegeId(request.getCollegeId());
        clazz.setHeadTeacherId(request.getHeadTeacherId());
        try {
            clazzApiMapper.insertClazz(clazz);
        } catch (DuplicateKeyException ex) {
            // 并发创建同名班级时由数据库唯一键兜底
            throw duplicateConflict(ex);
        }
        return clazzApiMapper.selectById(clazz.getId());
    }

    @Override
    public ClazzVO update(Integer id, ClazzRequest request) {
        if (clazzApiMapper.selectById(id) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "班级不存在");
        }
        String name = request.getName().trim();
        ensureNameAvailable(name, id);
        ensureCollegeExists(request.getCollegeId());
        ensureHeadTeacherInCollege(request.getHeadTeacherId(), request.getCollegeId());
        ensureHeadTeacherAvailable(request.getHeadTeacherId(), id);
        try {
            clazzApiMapper.updateClazz(id, name, request.getInfo(), request.getCollegeId(), request.getHeadTeacherId());
        } catch (DuplicateKeyException ex) {
            // 并发修改为同名班级或重复分配班主任时由数据库唯一键兜底
            throw duplicateConflict(ex);
        }
        clazzDetailCache.evict(id);
        return clazzApiMapper.selectById(id);
    }

    @Override
    public void delete(Integer id) {
        if (clazzApiMapper.selectById(id) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "班级不存在");
        }
        if (clazzApiMapper.countStudents(id) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "班级下存在学生，无法删除，请先合并或转移");
        }
        clazzApiMapper.deleteClazz(id);
        clazzDetailCache.evict(id);
    }

    @Override
    @Transactional
    public void merge(Integer sourceId, Integer targetId) {
        if (sourceId == null || targetId == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "源班级和目标班级不能为空");
        }
        if (sourceId.equals(targetId)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "源班级和目标班级不能相同");
        }
        ClazzVO source = clazzApiMapper.selectById(sourceId);
        if (source == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "源班级不存在");
        }
        ClazzVO target = clazzApiMapper.selectById(targetId);
        if (target == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "目标班级不存在");
        }
        // 学生与班主任都挂在学院下，跨学院合并会造成归属错乱
        if (!source.getCollegeId().equals(target.getCollegeId())) {
            throw new BusinessException(ErrorCode.CONFLICT, "不同学院的班级不能合并");
        }
        // 目标班级没有班主任时，把源班级班主任迁过去；两边都有则保留目标班主任
        if (source.getHeadTeacherId() != null && target.getHeadTeacherId() == null) {
            // 先清空源班级，避免 uk_clazz_head_teacher 在迁移瞬间产生唯一键冲突
            clazzApiMapper.clearHeadTeacher(sourceId);
            clazzApiMapper.updateHeadTeacher(targetId, source.getHeadTeacherId());
        }
        clazzApiMapper.moveStudents(sourceId, targetId);
        clazzApiMapper.deleteClazz(sourceId);
        // 源班级已删除、目标班级人数发生变化，两个 key 都要失效
        clazzDetailCache.evict(sourceId);
        clazzDetailCache.evict(targetId);
    }

    /**
     * 把数据库唯一键冲突翻译成可读的业务异常，避免并发场景直接暴露 500。
     */
    private BusinessException duplicateConflict(DuplicateKeyException ex) {
        String message = ex.getMessage() == null ? "" : ex.getMessage();
        if (message.contains("uk_clazz_head_teacher")) {
            return new BusinessException(ErrorCode.CONFLICT, "该教师已担任其他班级的班主任");
        }
        if (message.contains("uk_clazz_name")) {
            return new BusinessException(ErrorCode.CONFLICT, "班级名称已存在");
        }
        return new BusinessException(ErrorCode.CONFLICT, "班级数据冲突，请刷新后重试");
    }

    private void ensureNameAvailable(String name, Integer excludeId) {
        if (clazzApiMapper.countByName(name, excludeId) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "班级名称已存在");
        }
    }

    private void ensureCollegeExists(Integer collegeId) {
        if (clazzApiMapper.countCollegeById(collegeId) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "所属学院不存在");
        }
    }

    /**
     * 班主任必须是本班同学院的教师，跨学院不可选。
     */
    private void ensureHeadTeacherInCollege(Integer headTeacherId, Integer collegeId) {
        if (headTeacherId != null && clazzApiMapper.countTeacherInCollege(headTeacherId, collegeId) == 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "班主任必须与班级属于同一学院");
        }
    }

    /**
     * 班主任与班级是一对一关系：一名教师最多担任一个班级的班主任。
     */
    private void ensureHeadTeacherAvailable(Integer headTeacherId, Integer excludeId) {
        if (headTeacherId != null && clazzApiMapper.countByHeadTeacher(headTeacherId, excludeId) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "该教师已担任其他班级的班主任，一个班级只能有一名班主任");
        }
    }
}
