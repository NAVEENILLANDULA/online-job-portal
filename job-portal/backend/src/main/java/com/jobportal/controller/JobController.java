package com.jobportal.controller;

import com.jobportal.dto.JobRequest;
import com.jobportal.dto.JobResponse;
import com.jobportal.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    // PUBLIC
    @GetMapping("/api/jobs/public")
    public ResponseEntity<List<JobResponse>> getAllActiveJobs() {
        return ResponseEntity.ok(jobService.getAllActiveJobs());
    }

    @GetMapping("/api/jobs/public/search")
    public ResponseEntity<List<JobResponse>> searchJobs(@RequestParam String keyword) {
        return ResponseEntity.ok(jobService.searchJobs(keyword));
    }

    @GetMapping("/api/jobs/public/{id}")
    public ResponseEntity<JobResponse> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    // COMPANY
    @PostMapping("/api/company/jobs")
    public ResponseEntity<JobResponse> createJob(@Valid @RequestBody JobRequest request, Authentication auth) {
        return ResponseEntity.ok(jobService.createJob(request, auth.getName()));
    }

    @GetMapping("/api/company/jobs")
    public ResponseEntity<List<JobResponse>> getCompanyJobs(Authentication auth) {
        return ResponseEntity.ok(jobService.getCompanyJobs(auth.getName()));
    }

    @PutMapping("/api/company/jobs/{id}")
    public ResponseEntity<JobResponse> updateJob(@PathVariable Long id, @Valid @RequestBody JobRequest request, Authentication auth) {
        return ResponseEntity.ok(jobService.updateJob(id, request, auth.getName()));
    }

    @DeleteMapping("/api/company/jobs/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id, Authentication auth) {
        jobService.deleteJob(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
