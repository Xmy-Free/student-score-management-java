package com.wdd.studentmanager.api.clazz.controller;

import com.wdd.studentmanager.api.clazz.dto.ClazzRequest;
import com.wdd.studentmanager.api.clazz.service.ClazzApiService;
import com.wdd.studentmanager.api.clazz.vo.ClazzVO;
import com.wdd.studentmanager.api.clazz.vo.MergePreviewVO;
import com.wdd.studentmanager.common.ApiResponse;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.common.RequireRole;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 班级 REST 接口。
 *
 * <p>管理员与教师可查询和维护班级；删除与合并仅管理员可操作。</p>
 */
@RestController
@RequestMapping("/api/classes")
@RequireRole({"1", "3"})
public class ClazzApiController {

    private final ClazzApiService clazzApiService;

    public ClazzApiController(ClazzApiService clazzApiService) {
        this.clazzApiService = clazzApiService;
    }

    /**
     * 分页查询班级，支持按名称模糊过滤与学院精确筛选。
     */
    @GetMapping
    public ApiResponse<PageResult<ClazzVO>> page(@RequestParam(defaultValue = "1") int page,
                                                 @RequestParam(defaultValue = "10") int size,
                                                 @RequestParam(required = false) String name,
                                                 @RequestParam(required = false) Integer collegeId) {
        return ApiResponse.success(clazzApiService.page(page, size, name, collegeId));
    }

    /**
     * 查询班级详情。
     */
    @GetMapping("/{id}")
    public ApiResponse<ClazzVO> detail(@PathVariable Integer id) {
        return ApiResponse.success(clazzApiService.detail(id));
    }

    /**
     * 新增班级，成功返回 201。
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ClazzVO> create(@Valid @RequestBody ClazzRequest request) {
        return ApiResponse.created(clazzApiService.create(request));
    }

    /**
     * 修改班级。
     */
    @PutMapping("/{id}")
    public ApiResponse<ClazzVO> update(@PathVariable Integer id,
                                       @Valid @RequestBody ClazzRequest request) {
        return ApiResponse.success(clazzApiService.update(id, request));
    }

    /**
     * 删除班级，仅管理员，成功返回 204。
     */
    @DeleteMapping("/{id}")
    @RequireRole({"1"})
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        clazzApiService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * 批量删除班级，仅管理员，ids 以逗号分隔（如 ids=1,2,3）；任一班级有学生则整体拒绝，成功返回 204。
     */
    @DeleteMapping
    @RequireRole({"1"})
    public ResponseEntity<Void> deleteBatch(@RequestParam(value = "ids", required = false) List<Integer> ids) {
        clazzApiService.deleteBatch(ids);
        return ResponseEntity.noContent().build();
    }

    /**
     * 合并班级，仅管理员，成功返回 204。
     */
    @PostMapping("/{id}/merge")
    @RequireRole({"1"})
    public ResponseEntity<Void> merge(@PathVariable Integer id,
                                      @RequestParam Integer targetId) {
        clazzApiService.merge(id, targetId);
        return ResponseEntity.noContent().build();
    }

    /**
     * 合并前预览，仅管理员：返回双方人数、班主任去向与是否可合并，不产生写操作。
     */
    @GetMapping("/{id}/merge-preview")
    @RequireRole({"1"})
    public ApiResponse<MergePreviewVO> mergePreview(@PathVariable Integer id,
                                                    @RequestParam Integer targetId) {
        return ApiResponse.success(clazzApiService.mergePreview(id, targetId));
    }
}
