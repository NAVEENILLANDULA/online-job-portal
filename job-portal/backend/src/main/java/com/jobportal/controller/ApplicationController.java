package com.jobportal.controller;

import com.jobportal.dto.ApplicationResponse;
import com.jobportal.enums.ApplicationStatus;
import com.jobportal.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    // ========== USER ROUTES ==========

    @PostMapping("/api/user/jobs/{jobId}/apply")
    public ResponseEntity<ApplicationResponse> applyForJob(
            @PathVariable Long jobId,
            Authentication auth) {
        return ResponseEntity.ok(applicationService.applyForJob(jobId, auth.getName()));
    }

    @GetMapping("/api/user/applications")
    public ResponseEntity<List<ApplicationResponse>> getUserApplications(Authentication auth) {
        return ResponseEntity.ok(applicationService.getUserApplications(auth.getName()));
    }

    // ========== COMPANY ROUTES ==========

    @GetMapping("/api/company/jobs/{jobId}/applicants")
    public ResponseEntity<List<ApplicationResponse>> getJobApplicants(
            @PathVariable Long jobId,
            Authentication auth) {
        return ResponseEntity.ok(applicationService.getJobApplicants(jobId, auth.getName()));
    }

    @PatchMapping("/api/company/applications/{applicationId}/status")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
            @PathVariable Long applicationId,
            @RequestParam ApplicationStatus status,
            Authentication auth) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(applicationId, status, auth.getName()));
    }
}
