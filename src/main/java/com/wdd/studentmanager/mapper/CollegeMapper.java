package com.wdd.studentmanager.mapper;

import com.wdd.studentmanager.domain.College;

import java.util.List;

/**
 * 学院只读 Mapper。
 */
public interface CollegeMapper {
    List<College> findAll();
}
