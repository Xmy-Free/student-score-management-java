package com.wdd.studentmanager.domain;

/**
 * @Classname Teacher
 * @Description None
 * @Date 2019/6/28 18:55
 * @Created by WDD
 */
public class Teacher {
    private int id;
    private String sn;//学号
    private String username;
    private String password;
    private int collegeId;//所属学院
    private String collegeName;//所属学院名称
    private String sex = "男";
    private String mobile;
    private String qq;
    private String title;//职称
    private String education;//学历
    private String headClazzName;//担任班主任的班级
    private String photo;//头像

    public int getId() {
        return id;
    }

    public void setId(int id) {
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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public int getCollegeId() {
        return collegeId;
    }

    public void setCollegeId(int collegeId) {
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
