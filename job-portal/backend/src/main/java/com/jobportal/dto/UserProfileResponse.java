package com.jobportal.dto;

import com.jobportal.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private String phone;
    private String skills;
    private String education;
    private String experience;
    private String linkedIn;
    private String github;
    private String bio;
    private String location;
    private String resumeFilename;
    private boolean hasResume;  // true/false instead of sending raw bytes
    private LocalDateTime createdAt;
}
