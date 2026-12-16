package com.wdd.studentmanager.api.student.controller;

import com.wdd.studentmanager.api.student.dto.StudentCreateRequest;
import com.wdd.studentmanager.api.student.dto.StudentUpdateRequest;
import com.wdd.studentmanager.api.student.service.StudentApiService;
import com.wdd.studentmanager.api.student.vo.StudentVO;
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
 * 学生模块 REST 接口。
 */
@RestController
@RequestMapping("/api/students")
@RequireRole({"1", "3"})
public class StudentApiController {

    private final StudentApiService studentApiService;

    public StudentApiController(StudentApiService studentApiService) {
        this.studentApiService = studentApiService;
    }

    @GetMapping
    public ApiResponse<PageResult<StudentVO>> list(@RequestParam(defaultValue = "1") int page,
                                                   @RequestParam(defaultValue = "10") int size,
                                                   @RequestParam(required = false) String name,
                                                   @RequestParam(required = false) Integer clazzId) {
        return ApiResponse.success(studentApiService.page(page, size, name, clazzId));
    }

    @GetMapping("/{id}")
    public ApiResponse<StudentVO> detail(@PathVariable Integer id) {
        return ApiResponse.success(studentApiService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<StudentVO>> create(@Valid @RequestBody StudentCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created(studentApiService.create(request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<StudentVO> update(@PathVariable Integer id,
                                         @Valid @RequestBody StudentUpdateRequest request) {
        return ApiResponse.success(studentApiService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @RequireRole({"1"})
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        studentApiService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
