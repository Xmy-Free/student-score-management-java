package com.wdd.studentmanager.service;

import com.wdd.studentmanager.domain.College;

import java.util.List;

/**
 * 学院只读服务。
 */
public interface CollegeService {
    List<College> findAll();
}
