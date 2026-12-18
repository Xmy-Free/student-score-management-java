package com.wdd.studentmanager.api.clazz.vo;

/**
 * 班级合并预览出参。
 *
 * <p>在真正执行合并前返回双方班级的关键信息与合并影响：
 * 学生人数变化、班主任去向、是否可合并及不可合并原因，
 * 供前端弹窗确认，避免盲目调用合并接口后才发现规则冲突。</p>
 */
public class MergePreviewVO {

    private Integer sourceId;
    private String sourceName;
    private long sourceStudentCount;

    private Integer targetId;
    private String targetName;
    private long targetStudentCount;

    /** 合并后目标班级的学生总人数 */
    private long mergedStudentCount;

    private Integer sourceHeadTeacherId;
    private String sourceHeadTeacherName;
    private Integer targetHeadTeacherId;
    private String targetHeadTeacherName;

    /** 目标班级没有班主任且源班级有时，班主任将随合并迁移 */
    private boolean headTeacherWillMove;

    /** 合并后目标班级的班主任姓名（保留目标班级的优先） */
    private String headTeacherAfterMergeName;

    /** 是否满足全部合并规则 */
    private boolean mergeable;

    /** 不可合并时的原因（可合并时为 null） */
    private String blockReason;

    public Integer getSourceId() {
        return sourceId;
    }

    public void setSourceId(Integer sourceId) {
        this.sourceId = sourceId;
    }

    public String getSourceName() {
        return sourceName;
    }

    public void setSourceName(String sourceName) {
        this.sourceName = sourceName;
    }

    public long getSourceStudentCount() {
        return sourceStudentCount;
    }

    public void setSourceStudentCount(long sourceStudentCount) {
        this.sourceStudentCount = sourceStudentCount;
    }

    public Integer getTargetId() {
        return targetId;
    }

    public void setTargetId(Integer targetId) {
        this.targetId = targetId;
    }

    public String getTargetName() {
        return targetName;
    }

    public void setTargetName(String targetName) {
        this.targetName = targetName;
    }

    public long getTargetStudentCount() {
        return targetStudentCount;
    }

    public void setTargetStudentCount(long targetStudentCount) {
        this.targetStudentCount = targetStudentCount;
    }

    public long getMergedStudentCount() {
        return mergedStudentCount;
    }

    public void setMergedStudentCount(long mergedStudentCount) {
        this.mergedStudentCount = mergedStudentCount;
    }

    public Integer getSourceHeadTeacherId() {
        return sourceHeadTeacherId;
    }

    public void setSourceHeadTeacherId(Integer sourceHeadTeacherId) {
        this.sourceHeadTeacherId = sourceHeadTeacherId;
    }

    public String getSourceHeadTeacherName() {
        return sourceHeadTeacherName;
    }

    public void setSourceHeadTeacherName(String sourceHeadTeacherName) {
        this.sourceHeadTeacherName = sourceHeadTeacherName;
    }

    public Integer getTargetHeadTeacherId() {
        return targetHeadTeacherId;
    }

    public void setTargetHeadTeacherId(Integer targetHeadTeacherId) {
        this.targetHeadTeacherId = targetHeadTeacherId;
    }

    public String getTargetHeadTeacherName() {
        return targetHeadTeacherName;
    }

    public void setTargetHeadTeacherName(String targetHeadTeacherName) {
        this.targetHeadTeacherName = targetHeadTeacherName;
    }

    public boolean isHeadTeacherWillMove() {
        return headTeacherWillMove;
    }

    public void setHeadTeacherWillMove(boolean headTeacherWillMove) {
        this.headTeacherWillMove = headTeacherWillMove;
    }

    public String getHeadTeacherAfterMergeName() {
        return headTeacherAfterMergeName;
    }

    public void setHeadTeacherAfterMergeName(String headTeacherAfterMergeName) {
        this.headTeacherAfterMergeName = headTeacherAfterMergeName;
    }

    public boolean isMergeable() {
        return mergeable;
    }

    public void setMergeable(boolean mergeable) {
        this.mergeable = mergeable;
    }

    public String getBlockReason() {
        return blockReason;
    }

    public void setBlockReason(String blockReason) {
        this.blockReason = blockReason;
    }
}
