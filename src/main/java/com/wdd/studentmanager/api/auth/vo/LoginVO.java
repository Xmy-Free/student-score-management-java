package com.wdd.studentmanager.api.auth.vo;

/**
 * 登录用户信息。
 */
public class LoginVO {

    private Long id;
    private String username;
    private String role;
    private String roleName;

    public LoginVO() {
    }

    public LoginVO(Long id, String username, String role, String roleName) {
        this.id = id;
        this.username = username;
        this.role = role;
        this.roleName = roleName;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getRoleName() {
        return roleName;
    }

    public void setRoleName(String roleName) {
        this.roleName = roleName;
    }
}
