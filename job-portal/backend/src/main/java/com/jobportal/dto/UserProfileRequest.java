package com.jobportal.dto;

import lombok.Data;

@Data
public class UserProfileRequest {
    private String name;
    private String phone;
    private String skills;
    private String education;
    private String experience;
    private String linkedIn;
    private String github;
    private String bio;
    private String location;
}
