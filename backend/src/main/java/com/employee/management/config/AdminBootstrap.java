package com.employee.management.config;

import com.employee.management.entity.Role;
import com.employee.management.entity.User;
import com.employee.management.repository.RoleRepository;
import com.employee.management.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

@Configuration
public class AdminBootstrap {

    @Bean
    ApplicationRunner createInitialAdmin(
        UserRepository userRepository,
        RoleRepository roleRepository,
        PasswordEncoder passwordEncoder,
        @Value("${app.admin.email:}") String adminEmail,
        @Value("${app.admin.password:}") String adminPassword
    ) {
        return args -> {

            if (adminEmail.isBlank() || adminPassword.isBlank()) {
                System.out.println(
                    "Initial ADMIN bootstrap skipped: credentials not configured."
                );
                return;
            }

            if (userRepository.existsByEmailIgnoreCase(adminEmail)) {
                System.out.println("Initial ADMIN account already exists.");
                return;
            }

            Role adminRole = roleRepository.findByRoleName("ADMIN")
                .orElseThrow(() ->
                    new IllegalStateException("ADMIN role missing from database")
                );

            User admin = new User();
            admin.setEmail(adminEmail.trim().toLowerCase());
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setActive(true);
            admin.setRoles(Set.of(adminRole));

            userRepository.save(admin);

            System.out.println("Initial ADMIN account created.");
        };
    }
}
