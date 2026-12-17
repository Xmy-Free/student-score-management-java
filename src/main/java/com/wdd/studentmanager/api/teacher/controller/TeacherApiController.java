package com.wdd.studentmanager.api.teacher.controller;

import com.wdd.studentmanager.api.teacher.dto.TeacherCreateRequest;
import com.wdd.studentmanager.api.teacher.dto.TeacherUpdateRequest;
import com.wdd.studentmanager.api.teacher.service.TeacherApiService;
import com.wdd.studentmanager.api.teacher.vo.TeacherVO;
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
import org.springframework.web.bind.annotation.RestController;

/**
 * 教师 REST 接口。
 */
@RestController
@RequestMapping("/api/teachers")
@RequireRole({"1", "3"})
public class TeacherApiController {

    private final TeacherApiService teacherApiService;

    public TeacherApiController(TeacherApiService teacherApiService) {
        this.teacherApiService = teacherApiService;
    }

    @GetMapping
    public ApiResponse<PageResult<TeacherVO>> page(@RequestParam(defaultValue = "1") int page,
                                                   @RequestParam(defaultValue = "10") int size,
                                                   @RequestParam(required = false) String name,
                                                   @RequestParam(required = false) Integer collegeId) {
        return ApiResponse.success(teacherApiService.page(page, size, name, collegeId));
    }

    @GetMapping("/{id}")
    public ApiResponse<TeacherVO> detail(@PathVariable int id) {
        return ApiResponse.success(teacherApiService.detail(id));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TeacherVO>> create(@Valid @RequestBody TeacherCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created(teacherApiService.create(request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<TeacherVO> update(@PathVariable int id, @Valid @RequestBody TeacherUpdateRequest request) {
        return ApiResponse.success(teacherApiService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @RequireRole({"1"})
    public ResponseEntity<Void> delete(@PathVariable int id,
                                       @RequestParam(defaultValue = "false") boolean force) {
        teacherApiService.delete(id, force);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/head-class")
    @RequireRole({"1"})
    public ApiResponse<TeacherVO> assignHeadClazz(@PathVariable int id,
                                                  @RequestParam int clazzId) {
        return ApiResponse.success(teacherApiService.assignHeadClazz(id, clazzId));
    }

    @DeleteMapping("/{id}/head-class")
    @RequireRole({"1"})
    public ApiResponse<TeacherVO> clearHeadClazz(@PathVariable int id) {
        return ApiResponse.success(teacherApiService.clearHeadClazz(id));
    }
}
