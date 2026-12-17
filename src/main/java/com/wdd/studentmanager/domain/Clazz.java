package com.wdd.studentmanager.domain;

/**
 * 班级实体类
 */
public class Clazz {
	private Integer id;
	private String name;
	private String info;
	private Integer collegeId;
	private Integer headTeacherId;
	private String collegeName;
	private String headTeacherName;

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getInfo() {
		return info;
	}

	public void setInfo(String info) {
		this.info = info;
	}

	public Integer getCollegeId() {
		return collegeId;
	}

	public void setCollegeId(Integer collegeId) {
		this.collegeId = collegeId;
	}

	public Integer getHeadTeacherId() {
		return headTeacherId;
	}

	public void setHeadTeacherId(Integer headTeacherId) {
		this.headTeacherId = headTeacherId;
	}

	public String getCollegeName() {
		return collegeName;
	}

	public void setCollegeName(String collegeName) {
		this.collegeName = collegeName;
	}

	public String getHeadTeacherName() {
		return headTeacherName;
	}

	public void setHeadTeacherName(String headTeacherName) {
		this.headTeacherName = headTeacherName;
	}
}
