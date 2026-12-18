package com.wdd.studentmanager.service.Impl;

import com.wdd.studentmanager.common.CourseDetailCache;
import com.wdd.studentmanager.domain.Course;
import com.wdd.studentmanager.mapper.CourseMapper;
import com.wdd.studentmanager.service.CourseService;
import com.wdd.studentmanager.util.PageBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * @Classname CourseServiceImpl
 * @Description 课程管理业务实现
 * @Date 2019/6/29 20:09
 * @Created by WDD
 */
@Service
public class CourseServiceImpl implements CourseService {

    @Autowired
    private CourseMapper courseMapper;
    @Autowired
    private CourseDetailCache courseDetailCache;

    @Override
    public PageBean<Course> queryPage(Map<String, Object> paramMap) {
        PageBean<Course> pageBean = new PageBean<>((Integer) paramMap.get("pageno"),(Integer) paramMap.get("pagesize"));

        Integer startIndex = pageBean.getStartIndex();
        paramMap.put("startIndex",startIndex);
        List<Course> datas = courseMapper.queryList(paramMap);
        pageBean.setDatas(datas);

        Integer totalsize = courseMapper.queryCount(paramMap);
        pageBean.setTotalsize(totalsize);
        return pageBean;
    }

    @Override
    public int addCourse(Course course) {
        return courseMapper.addCourse(course);
    }

    @Override
    public int editCourse(Course course) {
        int rows = courseMapper.editCourse(course);
        if (rows > 0) {
            courseDetailCache.evict(course.getId());
        }
        return rows;
    }

    @Override
    @Transactional
    public int deleteCourse(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return 0;
        }
        // 旧版页面整批删除同样按外键依赖顺序清理关联数据
        courseMapper.deleteScoresByCourseIds(ids);
        courseMapper.deleteSelectedCoursesByCourseIds(ids);
        courseMapper.deleteAttendanceByCourseIds(ids);
        int rows = courseMapper.deleteCourse(ids);
        for (Integer id : ids) {
            courseDetailCache.evict(id);
        }
        return rows;
    }

    @Override
    public List<Course> getCourseById(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return Collections.emptyList();
        }
        return courseMapper.getCourseById(ids);
    }

    @Override
    public int findByName(String name) {
        return courseMapper.findByName(name);
    }

}
