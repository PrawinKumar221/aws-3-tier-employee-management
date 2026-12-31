package com.employee.management.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.UUID;

public record EmployeeRequest(
    @NotBlank @Size(max = 30) String employeeCode,
    @NotBlank @Size(max = 100) String firstName,
    @NotBlank @Size(max = 100) String lastName,
    @NotBlank @Email String email,
    @Size(max = 20) String phone,
    @NotNull UUID departmentId,
    UUID managerId,
    @NotBlank @Size(max = 100) String jobTitle,
    @NotNull @PastOrPresent LocalDate hireDate,
    @NotBlank @Pattern(regexp = "ACTIVE|INACTIVE|ON_LEAVE") String employmentStatus
) {}
