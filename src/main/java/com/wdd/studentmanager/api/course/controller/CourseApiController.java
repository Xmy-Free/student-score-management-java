package com.wdd.studentmanager.api.course.controller;

import com.wdd.studentmanager.api.course.dto.CourseCreateRequest;
import com.wdd.studentmanager.api.course.dto.CourseUpdateRequest;
import com.wdd.studentmanager.api.course.service.CourseApiService;
import com.wdd.studentmanager.api.course.vo.CourseVO;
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
 * 课程模块 REST 接口。
 */
@RestController
@RequestMapping("/api/courses")
public class CourseApiController {

    private final CourseApiService courseApiService;

    public CourseApiController(CourseApiService courseApiService) {
        this.courseApiService = courseApiService;
    }

    @GetMapping
    @RequireRole({"1", "2", "3"})
    public ApiResponse<PageResult<CourseVO>> list(@RequestParam(defaultValue = "1") int page,
                                                  @RequestParam(defaultValue = "10") int size,
                                                  @RequestParam(required = false) String name,
                                                  @RequestParam(required = false) Integer teacherId) {
        return ApiResponse.success(courseApiService.page(page, size, name, teacherId));
    }

    @GetMapping("/{id}")
    @RequireRole({"1", "2", "3"})
    public ApiResponse<CourseVO> detail(@PathVariable Integer id) {
        return ApiResponse.success(courseApiService.detail(id));
    }

    @PostMapping
    @RequireRole({"1", "3"})
    public ResponseEntity<ApiResponse<CourseVO>> create(@Valid @RequestBody CourseCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(courseApiService.create(request)));
    }

    @PutMapping("/{id}")
    @RequireRole({"1", "3"})
    public ApiResponse<CourseVO> update(@PathVariable Integer id,
                                        @Valid @RequestBody CourseUpdateRequest request) {
        return ApiResponse.success(courseApiService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @RequireRole({"1"})
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        courseApiService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
