package com.wdd.studentmanager.service.Impl;

import com.wdd.studentmanager.common.BusinessException;
import com.wdd.studentmanager.common.ErrorCode;
import com.wdd.studentmanager.domain.Clazz;
import com.wdd.studentmanager.domain.Student;
import com.wdd.studentmanager.mapper.ClazzMapper;
import com.wdd.studentmanager.service.ClazzService;
import com.wdd.studentmanager.util.PageBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * @Classname ClazzServiceImpl
 * @Description None
 * @Date 2019/6/26 10:14
 * @Created by WDD
 */
@Service
public class ClazzServiceImpl implements ClazzService {

    @Autowired
    private ClazzMapper clazzMapper;

    @Override
    public PageBean<Clazz> queryPage(Map<String, Object> paramMap) {
        PageBean<Clazz> pageBean = new PageBean<>((Integer) paramMap.get("pageno"),(Integer) paramMap.get("pagesize"));

        Integer startIndex = pageBean.getStartIndex();
        paramMap.put("startIndex",startIndex);
        List<Clazz> datas = clazzMapper.queryList(paramMap);
        pageBean.setDatas(datas);

        Integer totalsize = clazzMapper.queryCount(paramMap);
        pageBean.setTotalsize(totalsize);
        return pageBean;
    }

    @Override
    public int addClazz(Clazz clazz) {
        checkCollegeAndHeadTeacher(clazz);
        return clazzMapper.addClazz(clazz);
    }

    @Override
    @Transactional
    public int deleteClazz(List<Integer> ids) {
        return clazzMapper.deleteClazz(ids);
    }

    @Override
    public int editClazz(Clazz clazz) {
        checkCollegeAndHeadTeacher(clazz);
        return clazzMapper.editClazz(clazz);
    }

    @Override
    public Clazz findByName(String clazzName) {
        return clazzMapper.findByName(clazzName);
    }

    /**
     * 校验班级所属学院存在，且班主任必须是同学院教师、且未担任其他班级班主任。
     */
    private void checkCollegeAndHeadTeacher(Clazz clazz) {
        Integer collegeId = clazz.getCollegeId();
        if (collegeId == null || collegeId <= 0 || clazzMapper.countCollegeById(collegeId) == 0) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "请选择所属学院");
        }
        Integer headTeacherId = clazz.getHeadTeacherId();
        if (headTeacherId == null || headTeacherId <= 0) {
            clazz.setHeadTeacherId(null);
            return;
        }
        if (clazzMapper.countTeacherInCollege(headTeacherId, collegeId) == 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "班主任必须与班级属于同一学院");
        }
        if (clazzMapper.countByHeadTeacher(headTeacherId, clazz.getId()) > 0) {
            throw new BusinessException(ErrorCode.CONFLICT, "该教师已担任其他班级的班主任，一个班级只能有一名班主任");
        }
    }

}
