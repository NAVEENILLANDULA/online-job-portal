package com.jobportal.controller;

import com.jobportal.dto.UserProfileRequest;
import com.jobportal.dto.UserProfileResponse;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/user/profile")
@RequiredArgsConstructor
public class UserProfileController {

    private final UserRepository userRepository;

    // ========== GET PROFILE ==========
    @GetMapping
    public ResponseEntity<UserProfileResponse> getProfile(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(toProfileResponse(user));
    }

    // ========== UPDATE PROFILE ==========
    @PutMapping
    public ResponseEntity<UserProfileResponse> updateProfile(
            @RequestBody UserProfileRequest request,
            Authentication auth) {
        User user = getUser(auth);

        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getSkills() != null) user.setSkills(request.getSkills());
        if (request.getEducation() != null) user.setEducation(request.getEducation());
        if (request.getExperience() != null) user.setExperience(request.getExperience());
        if (request.getLinkedIn() != null) user.setLinkedIn(request.getLinkedIn());
        if (request.getGithub() != null) user.setGithub(request.getGithub());
        if (request.getBio() != null) user.setBio(request.getBio());
        if (request.getLocation() != null) user.setLocation(request.getLocation());

        userRepository.save(user);
        return ResponseEntity.ok(toProfileResponse(user));
    }

    // ========== UPLOAD RESUME TO DATABASE ==========
    @PostMapping("/resume/upload")
    public ResponseEntity<UserProfileResponse> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication auth) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        if (!"application/pdf".equals(file.getContentType())) {
            return ResponseEntity.badRequest().build();
        }

        User user = getUser(auth);

        // Store PDF bytes directly in DB
        user.setResumeData(file.getBytes());
        user.setResumeFilename(file.getOriginalFilename());
        user.setResumeContentType(file.getContentType());

        userRepository.save(user);
        return ResponseEntity.ok(toProfileResponse(user));
    }

    // ========== DOWNLOAD/VIEW RESUME FROM DATABASE ==========
    @GetMapping("/resume/download")
    public ResponseEntity<byte[]> downloadResume(Authentication auth) {
        User user = getUser(auth);

        if (user.getResumeData() == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + user.getResumeFilename() + "\"")
                .body(user.getResumeData());
    }

    // ========== DOWNLOAD RESUME BY USER ID (for company to view) ==========
    @GetMapping("/resume/download/{userId}")
    public ResponseEntity<byte[]> downloadResumeByUserId(
            @PathVariable Long userId,
            Authentication auth) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getResumeData() == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + user.getResumeFilename() + "\"")
                .body(user.getResumeData());
    }

    // ========== DELETE RESUME ==========
    @DeleteMapping("/resume")
    public ResponseEntity<UserProfileResponse> deleteResume(Authentication auth) {
        User user = getUser(auth);
        user.setResumeData(null);
        user.setResumeFilename(null);
        user.setResumeContentType(null);
        userRepository.save(user);
        return ResponseEntity.ok(toProfileResponse(user));
    }

    // ========== HELPERS ==========
    private User getUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private UserProfileResponse toProfileResponse(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .phone(user.getPhone())
                .skills(user.getSkills())
                .education(user.getEducation())
                .experience(user.getExperience())
                .linkedIn(user.getLinkedIn())
                .github(user.getGithub())
                .resumeFilename(user.getResumeFilename())
                .hasResume(user.getResumeData() != null)
                .bio(user.getBio())
                .location(user.getLocation())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
