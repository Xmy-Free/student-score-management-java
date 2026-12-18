package com.wdd.studentmanager.api.score.controller;

import com.wdd.studentmanager.api.score.dto.ScoreCreateRequest;
import com.wdd.studentmanager.api.score.dto.ScoreUpdateRequest;
import com.wdd.studentmanager.api.score.service.ScoreApiService;
import com.wdd.studentmanager.api.score.vo.ScoreVO;
import com.wdd.studentmanager.common.ApiResponse;
import com.wdd.studentmanager.common.CurrentUser;
import com.wdd.studentmanager.common.PageResult;
import com.wdd.studentmanager.common.RequireRole;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import java.math.BigDecimal;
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
 * 成绩 REST 接口。
 */
@RestController
@RequestMapping("/api/scores")
public class ScoreApiController {

    private final ScoreApiService scoreApiService;

    public ScoreApiController(ScoreApiService scoreApiService) {
        this.scoreApiService = scoreApiService;
    }

    @GetMapping
    @RequireRole({"1", "2", "3"})
    public ApiResponse<PageResult<ScoreVO>> list(@RequestParam(defaultValue = "1") int page,
                                                 @RequestParam(defaultValue = "10") int size,
                                                 @RequestParam(required = false) Integer studentId,
                                                 @RequestParam(required = false) Integer courseId,
                                                 @RequestParam(required = false) BigDecimal minScore,
                                                 @RequestParam(required = false) BigDecimal maxScore,
                                                 HttpSession session) {
        if ("2".equals(CurrentUser.getRole(session))) {
            Long currentId = CurrentUser.getId(session);
            studentId = currentId == null ? -1 : currentId.intValue();
        }
        return ApiResponse.success(scoreApiService.page(page, size, studentId, courseId, minScore, maxScore));
    }

    @GetMapping("/{id}")
    @RequireRole({"1", "2", "3"})
    public ApiResponse<ScoreVO> detail(@PathVariable Integer id, HttpSession session) {
        return ApiResponse.success(scoreApiService.detail(id,
                CurrentUser.getRole(session), CurrentUser.getId(session)));
    }

    @PostMapping
    @RequireRole({"1", "3"})
    public ResponseEntity<ApiResponse<ScoreVO>> create(@Valid @RequestBody ScoreCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(scoreApiService.create(request)));
    }

    @PutMapping("/{id}")
    @RequireRole({"1", "3"})
    public ApiResponse<ScoreVO> update(@PathVariable Integer id,
                                       @Valid @RequestBody ScoreUpdateRequest request) {
        return ApiResponse.success(scoreApiService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @RequireRole({"1"})
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        scoreApiService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
