package com.wdd.studentmanager.api.clazz.service.impl;

import com.wdd.studentmanager.api.clazz.dto.ClazzRequest;
import com.wdd.studentmanager.api.clazz.service.ClazzApiService;
import com.wdd.studentmanager.api.clazz.vo.ClazzVO;
import com.wdd.studentmanager.api.clazz.vo.MergePreviewVO;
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
 * 班级 REST 服务实现。
 *
 * <p>班级与学院、教师、学生存在跨表约束，写操作统一在服务层校验：
 * 名称唯一、学院存在、班主任同学院且一带一；并发冲突由数据库唯一键兜底。
 * 详情读取使用 clazzDetail 缓存，所有写路径负责失效。</p>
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
    public PageResult<ClazzVO> page(int page, int size, String name, Integer collegeId) {
        int currentPage = page < DEFAULT_PAGE ? DEFAULT_PAGE : page;
        int pageSize = size < 1 ? DEFAULT_SIZE : Math.min(size, MAX_SIZE);
        String keyword = normalizeKeyword(name);
        if (collegeId != null) {
            // 与新增/修改的学院校验保持同一口径：不存在的学院直接拒绝
            ensureCollegeExists(collegeId);
        }

        // 页码可能被传入 Integer.MAX_VALUE，偏移量必须用 long，避免溢出成负数
        long offset = (long) (currentPage - 1) * pageSize;
        long total = clazzApiMapper.countPage(keyword, collegeId);
        List<ClazzVO> records = offset >= total
                ? Collections.emptyList()
                : clazzApiMapper.selectPage(keyword, collegeId, offset, pageSize);
        return new PageResult<>(records, total, currentPage, pageSize);
    }

    @Override
    @Cacheable(cacheNames = ClazzDetailCache.CACHE_NAME, key = "#id")
    public ClazzVO detail(Integer id) {
        return requireClazz(id, "班级不存在");
    }

    @Override
    public ClazzVO create(ClazzRequest request) {
        String name = request.getName().trim();
        String info = normalizeInfo(request.getInfo());
        ensureNameAvailable(name, null);
        ensureCollegeExists(request.getCollegeId());
        ensureHeadTeacherInCollege(request.getHeadTeacherId(), request.getCollegeId());
        ensureHeadTeacherAvailable(request.getHeadTeacherId(), null);

        ClazzVO clazz = new ClazzVO();
        clazz.setName(name);
        clazz.setInfo(info);
        clazz.setCollegeId(request.getCollegeId());
        clazz.setHeadTeacherId(request.getHeadTeacherId());
        try {
            clazzApiMapper.insertClazz(clazz);
        } catch (DuplicateKeyException ex) {
            throw duplicateConflict(ex);
        }
        return clazzApiMapper.selectById(clazz.getId());
    }

    @Override
    public ClazzVO update(Integer id, ClazzRequest request) {
        requireClazz(id, "班级不存在");

        String name = request.getName().trim();
        ensureNameAvailable(name, id);
        ensureCollegeExists(request.getCollegeId());
        ensureHeadTeacherInCollege(request.getHeadTeacherId(), request.getCollegeId());
        ensureHeadTeacherAvailable(request.getHeadTeacherId(), id);

        try {
            clazzApiMapper.updateClazz(id, name, normalizeInfo(request.getInfo()), request.getCollegeId(), request.getHeadTeacherId());
        } catch (DuplicateKeyException ex) {
            throw duplicateConflict(ex);
        }
        clazzDetailCache.evict(id);
        return clazzApiMapper.selectById(id);
    }

    @Override
    public void delete(Integer id) {
        requireClazz(id, "班级不存在");
        if (clazzApiMapper.countStudents(id) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "班级下存在学生，无法删除，请先合并或转移");
        }
        clazzApiMapper.deleteClazz(id);
        clazzDetailCache.evict(id);
    }

    @Override
    @Transactional
    public void deleteBatch(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "请选择要删除的班级");
        }
        // 先整批校验，任一班级不满足条件则整体拒绝，不做部分删除
        for (Integer id : ids) {
            ClazzVO clazz = requireClazz(id, "班级不存在");
            if (clazzApiMapper.countStudents(id) > 0) {
                throw new BusinessException(ErrorCode.CONFLICT,
                        "班级「" + clazz.getName() + "」下存在学生，无法删除，请先合并或转移");
            }
        }
        clazzApiMapper.deleteClazzBatch(ids);
        for (Integer id : ids) {
            clazzDetailCache.evict(id);
        }
    }

    @Override
    @Transactional
    public void merge(Integer sourceId, Integer targetId) {
        ClazzVO[] pair = requireMergeable(sourceId, targetId);
        ClazzVO source = pair[0];
        ClazzVO target = pair[1];

        // 目标班级空位时接收源班主任；两边都有班主任则保留目标班级的
        if (source.getHeadTeacherId() != null && target.getHeadTeacherId() == null) {
            // 先清空源班级，避免 uk_clazz_head_teacher 在两条 UPDATE 之间冲突
            clazzApiMapper.clearHeadTeacher(sourceId);
            clazzApiMapper.updateHeadTeacher(targetId, source.getHeadTeacherId());
        }
        clazzApiMapper.moveStudents(sourceId, targetId);
        clazzApiMapper.deleteClazz(sourceId);

        // 源班级已删除，目标班级人数与班主任可能变化
        clazzDetailCache.evict(sourceId);
        clazzDetailCache.evict(targetId);
    }

    @Override
    public MergePreviewVO mergePreview(Integer sourceId, Integer targetId) {
        ClazzVO[] pair = requireMergePair(sourceId, targetId);
        ClazzVO source = pair[0];
        ClazzVO target = pair[1];

        MergePreviewVO preview = new MergePreviewVO();
        preview.setSourceId(source.getId());
        preview.setSourceName(source.getName());
        preview.setSourceStudentCount(source.getStudentCount());
        preview.setTargetId(target.getId());
        preview.setTargetName(target.getName());
        preview.setTargetStudentCount(target.getStudentCount());
        preview.setMergedStudentCount(source.getStudentCount() + target.getStudentCount());
        preview.setSourceHeadTeacherId(source.getHeadTeacherId());
        preview.setSourceHeadTeacherName(source.getHeadTeacherName());
        preview.setTargetHeadTeacherId(target.getHeadTeacherId());
        preview.setTargetHeadTeacherName(target.getHeadTeacherName());

        // 与 merge 的实际行为保持同一规则：目标班级空位时源班主任迁移，否则保留目标班主任
        boolean willMove = source.getHeadTeacherId() != null && target.getHeadTeacherId() == null;
        preview.setHeadTeacherWillMove(willMove);
        String afterMerge = target.getHeadTeacherName() != null
                ? target.getHeadTeacherName()
                : source.getHeadTeacherName();
        preview.setHeadTeacherAfterMergeName(afterMerge);

        // 预览不抛冲突异常，把规则冲突以 mergeable/blockReason 表达，便于前端直接展示
        if (!source.getCollegeId().equals(target.getCollegeId())) {
            preview.setMergeable(false);
            preview.setBlockReason("不同学院的班级不能合并");
        } else {
            preview.setMergeable(true);
        }
        return preview;
    }

    /**
     * 校验合并双方的基础参数与存在性，返回 [source, target]；
     * 规则层面的学院冲突留给调用方决定是抛异常（merge）还是降级为提示（preview）。
     */
    private ClazzVO[] requireMergePair(Integer sourceId, Integer targetId) {
        if (sourceId == null || targetId == null) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "源班级和目标班级不能为空");
        }
        if (sourceId.equals(targetId)) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "源班级和目标班级不能相同");
        }
        return new ClazzVO[]{
                requireClazz(sourceId, "源班级不存在"),
                requireClazz(targetId, "目标班级不存在")
        };
    }

    private ClazzVO[] requireMergeable(Integer sourceId, Integer targetId) {
        ClazzVO[] pair = requireMergePair(sourceId, targetId);
        if (!pair[0].getCollegeId().equals(pair[1].getCollegeId())) {
            throw new BusinessException(ErrorCode.CONFLICT, "不同学院的班级不能合并");
        }
        return pair;
    }

    private ClazzVO requireClazz(Integer id, String message) {
        ClazzVO clazz = clazzApiMapper.selectById(id);
        if (clazz == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, message);
        }
        return clazz;
    }

    private String normalizeKeyword(String name) {
        if (name == null) {
            return null;
        }
        String keyword = name.trim();
        if (keyword.isEmpty()) {
            return null;
        }
        // 转义 LIKE 通配符，保证用户输入按字面匹配（XML 中配合 ESCAPE 使用）
        return keyword.replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }

    /**
     * 简介去除首尾空格，与旧版页面路径行为保持一致。
     */
    private String normalizeInfo(String info) {
        return info == null ? null : info.trim();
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

    private void ensureHeadTeacherInCollege(Integer headTeacherId, Integer collegeId) {
        if (headTeacherId != null && clazzApiMapper.countTeacherInCollege(headTeacherId, collegeId) == 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "班主任必须与班级属于同一学院");
        }
    }

    private void ensureHeadTeacherAvailable(Integer headTeacherId, Integer excludeId) {
        if (headTeacherId != null && clazzApiMapper.countByHeadTeacher(headTeacherId, excludeId) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "该教师已担任其他班级的班主任，一个班级只能有一名班主任");
        }
    }

    /**
     * 并发写入时数据库唯一键会先于业务校验触发，这里翻译成可读提示。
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
}
