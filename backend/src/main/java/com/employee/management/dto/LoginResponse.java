package com.employee.management.dto;

import java.util.List;

public record LoginResponse(
    String accessToken,
    String tokenType,
    List<String> roles
) {}
