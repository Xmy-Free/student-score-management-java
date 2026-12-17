package com.wdd.studentmanager.service.Impl;

import com.wdd.studentmanager.domain.College;
import com.wdd.studentmanager.mapper.CollegeMapper;
import com.wdd.studentmanager.service.CollegeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 学院只读服务实现。
 */
@Service
public class CollegeServiceImpl implements CollegeService {

    @Autowired
    private CollegeMapper collegeMapper;

    @Override
    public List<College> findAll() {
        return collegeMapper.findAll();
    }
}
