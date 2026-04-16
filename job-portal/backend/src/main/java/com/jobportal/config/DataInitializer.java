package com.jobportal.config;

import com.jobportal.entity.User;
import com.jobportal.enums.Role;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        // Admin
        if (!userRepository.existsByEmail("admin@jobportal.com")) {
            userRepository.save(User.builder()
                    .name("Admin")
                    .email("admin@jobportal.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .active(true)
                    .build());
            log.info(">>> Admin created: admin@jobportal.com / admin123");
        }

        // Sample Company
        if (!userRepository.existsByEmail("hr@techcorp.com")) {
            userRepository.save(User.builder()
                    .name("TechCorp HR")
                    .email("hr@techcorp.com")
                    .password(passwordEncoder.encode("company123"))
                    .role(Role.COMPANY)
                    .companyName("TechCorp Solutions")
                    .companyDescription("Leading software development company specializing in cloud solutions.")
                    .website("https://techcorp.example.com")
                    .location("San Francisco, CA")
                    .active(true)
                    .build());
            log.info(">>> Company created: hr@techcorp.com / company123");
        }

        // Sample User
        if (!userRepository.existsByEmail("john@example.com")) {
            userRepository.save(User.builder()
                    .name("John Doe")
                    .email("john@example.com")
                    .password(passwordEncoder.encode("user123"))
                    .role(Role.USER)
                    .phone("+1 555 0100")
                    .skills("React, Node.js, TypeScript, Java")
                    .active(true)
                    .build());
            log.info(">>> User created: john@example.com / user123");
        }
    }
}
