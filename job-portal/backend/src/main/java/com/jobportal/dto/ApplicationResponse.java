package com.jobportal.dto;

import com.jobportal.enums.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {
    private Long id;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;

    // Job info
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private String jobLocation;
    private String jobType;

    // User info
    private Long userId;
    private String userName;
    private String userEmail;
    private String userPhone;
    private String userSkills;
    private String userEducation;
    private String userBio;
    private boolean userHasResume;
    private String resumeDownloadUrl; // endpoint to download resume
}
