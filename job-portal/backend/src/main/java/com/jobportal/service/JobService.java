package com.jobportal.service;

import com.jobportal.dto.JobRequest;
import com.jobportal.dto.JobResponse;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.exception.UnauthorizedException;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    // PUBLIC
    public List<JobResponse> getAllActiveJobs() {
        return jobRepository.findByActiveTrue().stream().map(this::toJobResponse).collect(Collectors.toList());
    }

    public List<JobResponse> searchJobs(String keyword) {
        return jobRepository.searchJobs(keyword).stream().map(this::toJobResponse).collect(Collectors.toList());
    }

    public JobResponse getJobById(Long id) {
        return toJobResponse(jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id)));
    }

    // COMPANY
    public JobResponse createJob(JobRequest request, String companyEmail) {
        User company = userRepository.findByEmail(companyEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .salary(request.getSalary())
                .jobType(request.getJobType())
                .experience(request.getExperience())
                .skills(request.getSkills())
                .company(company)
                .active(true)
                .build();

        return toJobResponse(jobRepository.save(job));
    }

    public List<JobResponse> getCompanyJobs(String companyEmail) {
        User company = userRepository.findByEmail(companyEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        return jobRepository.findByCompany(company).stream().map(this::toJobResponse).collect(Collectors.toList());
    }

    public JobResponse updateJob(Long jobId, JobRequest request, String companyEmail) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (!job.getCompany().getEmail().equals(companyEmail)) {
            throw new UnauthorizedException("You are not authorized to update this job");
        }
        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setLocation(request.getLocation());
        job.setSalary(request.getSalary());
        job.setJobType(request.getJobType());
        job.setExperience(request.getExperience());
        job.setSkills(request.getSkills());
        return toJobResponse(jobRepository.save(job));
    }

    public void deleteJob(Long jobId, String companyEmail) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (!job.getCompany().getEmail().equals(companyEmail)) {
            throw new UnauthorizedException("You are not authorized to delete this job");
        }
        job.setActive(false);
        jobRepository.save(job);
    }

    // ADMIN
    public List<JobResponse> getAllJobs() {
        return jobRepository.findAll().stream().map(this::toJobResponse).collect(Collectors.toList());
    }

    public void adminDeleteJob(Long jobId) {
        jobRepository.delete(jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found")));
    }

    public JobResponse toJobResponse(Job job) {
        long appCount = job.getApplications() != null ? job.getApplications().size() : 0;
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .salary(job.getSalary())
                .jobType(job.getJobType())
                .experience(job.getExperience())
                .skills(job.getSkills())
                .active(job.isActive())
                .createdAt(job.getCreatedAt())
                .companyName(job.getCompany().getCompanyName() != null
                        ? job.getCompany().getCompanyName() : job.getCompany().getName())
                .companyId(job.getCompany().getId())
                .companyLocation(job.getCompany().getLocation())
                .companyDescription(job.getCompany().getCompanyDescription())
                .companyWebsite(job.getCompany().getWebsite())
                .applicationCount(appCount)
                .build();
    }
}
