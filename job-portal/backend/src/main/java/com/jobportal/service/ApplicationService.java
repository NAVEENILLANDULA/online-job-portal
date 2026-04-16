package com.jobportal.service;

import com.jobportal.dto.ApplicationRequest;
import com.jobportal.dto.ApplicationResponse;
import com.jobportal.entity.Application;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.enums.ApplicationStatus;
import com.jobportal.exception.ResourceAlreadyExistsException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.exception.UnauthorizedException;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    // ========== USER ==========

    public ApplicationResponse applyForJob(Long jobId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Check resume uploaded
        if (user.getResumeData() == null) {
            throw new IllegalStateException("Please upload your resume before applying");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (!job.isActive()) {
            throw new IllegalStateException("This job is no longer active");
        }

        if (applicationRepository.existsByUserAndJob(user, job)) {
            throw new ResourceAlreadyExistsException("You have already applied for this job");
        }

        Application application = Application.builder()
                .user(user)
                .job(job)
                .status(ApplicationStatus.PENDING)
                .build();

        return toApplicationResponse(applicationRepository.save(application));
    }

    public List<ApplicationResponse> getUserApplications(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return applicationRepository.findByUser(user).stream()
                .map(this::toApplicationResponse)
                .collect(Collectors.toList());
    }

    // ========== COMPANY ==========

    public List<ApplicationResponse> getJobApplicants(Long jobId, String companyEmail) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (!job.getCompany().getEmail().equals(companyEmail)) {
            throw new UnauthorizedException("You are not authorized to view this job's applicants");
        }

        return applicationRepository.findByJob(job).stream()
                .map(this::toApplicationResponse)
                .collect(Collectors.toList());
    }

    public ApplicationResponse updateApplicationStatus(Long applicationId, ApplicationStatus status, String companyEmail) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJob().getCompany().getEmail().equals(companyEmail)) {
            throw new UnauthorizedException("You are not authorized to update this application");
        }

        application.setStatus(status);
        return toApplicationResponse(applicationRepository.save(application));
    }

    // ========== ADMIN ==========

    public List<ApplicationResponse> getAllApplications() {
        return applicationRepository.findAll().stream()
                .map(this::toApplicationResponse)
                .collect(Collectors.toList());
    }

    // ========== HELPER ==========

    private ApplicationResponse toApplicationResponse(Application application) {
        User user = application.getUser();
        boolean hasResume = user.getResumeData() != null;

        return ApplicationResponse.builder()
                .id(application.getId())
                .status(application.getStatus())
                .appliedAt(application.getAppliedAt())
                .jobId(application.getJob().getId())
                .jobTitle(application.getJob().getTitle())
                .companyName(application.getJob().getCompany().getCompanyName() != null
                        ? application.getJob().getCompany().getCompanyName()
                        : application.getJob().getCompany().getName())
                .jobLocation(application.getJob().getLocation())
                .jobType(application.getJob().getJobType())
                .userId(user.getId())
                .userName(user.getName())
                .userEmail(user.getEmail())
                .userPhone(user.getPhone())
                .userSkills(user.getSkills())
                .userEducation(user.getEducation())
                .userBio(user.getBio())
                .userHasResume(hasResume)
                .resumeDownloadUrl(hasResume ? "/api/user/profile/resume/download/" + user.getId() : null)
                .build();
    }
}
