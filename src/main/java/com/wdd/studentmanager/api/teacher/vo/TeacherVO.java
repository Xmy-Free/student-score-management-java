package com.wdd.studentmanager.api.teacher.vo;

/**
 * 教师视图对象。
 */
public class TeacherVO {

    private Integer id;
    private String sn;
    private String username;
    private Integer collegeId;
    private String collegeName;
    private String sex;
    private String mobile;
    private String qq;
    private String title;
    private String education;
    private Integer headClazzId;
    private String headClazzName;
    private String photo;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getSn() {
        return sn;
    }

    public void setSn(String sn) {
        this.sn = sn;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public Integer getCollegeId() {
        return collegeId;
    }

    public void setCollegeId(Integer collegeId) {
        this.collegeId = collegeId;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public void setCollegeName(String collegeName) {
        this.collegeName = collegeName;
    }

    public String getSex() {
        return sex;
    }

    public void setSex(String sex) {
        this.sex = sex;
    }

    public String getMobile() {
        return mobile;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public String getQq() {
        return qq;
    }

    public void setQq(String qq) {
        this.qq = qq;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getEducation() {
        return education;
    }

    public void setEducation(String education) {
        this.education = education;
    }

    public Integer getHeadClazzId() {
        return headClazzId;
    }

    public void setHeadClazzId(Integer headClazzId) {
        this.headClazzId = headClazzId;
    }

    public String getHeadClazzName() {
        return headClazzName;
    }

    public void setHeadClazzName(String headClazzName) {
        this.headClazzName = headClazzName;
    }

    public String getPhoto() {
        return photo;
    }

    public void setPhoto(String photo) {
        this.photo = photo;
    }
}
