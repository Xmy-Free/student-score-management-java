package com.wdd.studentmanager.service.Impl;

import com.wdd.studentmanager.domain.Score;
import com.wdd.studentmanager.mapper.ScoreMapper;
import com.wdd.studentmanager.service.ScoreService;
import com.wdd.studentmanager.util.PageBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * @Classname ScoreServiceImpl
 * @Description 成绩管理业务实现
 * @Date 2019/7/3 11:45
 * @Created by WDD
 */
@Service
public class ScoreServiceImpl implements ScoreService {

    @Autowired
    private ScoreMapper scoreMapper;

    @Override
    public PageBean<Score> queryPage(Map<String, Object> paramMap) {
        PageBean<Score> pageBean = new PageBean<>((Integer) paramMap.get("pageno"),(Integer) paramMap.get("pagesize"));

        Integer startIndex = pageBean.getStartIndex();
        paramMap.put("startIndex",startIndex);
        List<Score> datas = scoreMapper.queryList(paramMap);
        pageBean.setDatas(datas);

        Integer totalsize = scoreMapper.queryCount(paramMap);
        pageBean.setTotalsize(totalsize);
        return pageBean;
    }

    @Override
    public boolean isScore(Score score) {
        Score sc = scoreMapper.isScore(score);
        if(sc != null){
            return true;
        }else{
            return false;
        }
    }

    @Override
    public boolean isScoreExcludeSelf(Score score) {
        return scoreMapper.isScoreExcludeId(score) != null;
    }

    @Override
    @Transactional
    public int addScore(Score score) {
        int count = scoreMapper.addScore(score);
        if (count > 0) {
            // 录入或导入成绩时同步补选课，并按选课表刷新课程已选人数
            if (scoreMapper.countSelectedCourse(score.getStudentId(), score.getCourseId()) == 0) {
                scoreMapper.insertSelectedCourse(score.getStudentId(), score.getCourseId());
            }
            scoreMapper.refreshCourseSelectedNum(score.getCourseId());
        }
        return count;
    }

    @Override
    public int editScore(Score score) {
        return scoreMapper.editScore(score);
    }

    @Override
    public int deleteScore(Integer id) {
        return scoreMapper.deleteScore(id);
    }

    @Override
    public List<Score> getAll(Score score) {
        return scoreMapper.getAll(score);
    }

    @Override
    public Integer findStudentIdByName(String username) {
        return scoreMapper.findStudentIdByName(username);
    }

    @Override
    public Integer findCourseIdByName(String name) {
        return scoreMapper.findCourseIdByName(name);
    }
}
