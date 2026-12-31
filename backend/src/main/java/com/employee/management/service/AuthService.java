package com.employee.management.service;

import com.employee.management.dto.LoginRequest;
import com.employee.management.dto.LoginResponse;
import com.employee.management.security.CustomUserDetails;
import com.employee.management.security.JwtService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
        AuthenticationManager authenticationManager,
        JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {

        var authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.email(),
                request.password()
            )
        );

        CustomUserDetails user =
            (CustomUserDetails) authentication.getPrincipal();

        String token = jwtService.generateToken(user);

        var roles = user.getAuthorities().stream()
            .map(authority -> authority.getAuthority().replace("ROLE_", ""))
            .toList();

        return new LoginResponse(token, "Bearer", roles);
    }
}
