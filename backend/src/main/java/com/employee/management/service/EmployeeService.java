package com.employee.management.service;

import com.employee.management.dto.EmployeeRequest;
import com.employee.management.entity.Employee;
import com.employee.management.repository.EmployeeRepository;
import com.employee.management.repository.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class EmployeeService {
    private final EmployeeRepository employees;
    private final DepartmentRepository departments;

    public EmployeeService(EmployeeRepository employees, DepartmentRepository departments) {
        this.employees = employees;
        this.departments = departments;
    }

    public List<Employee> findAll() {
        return employees.findAll();
    }

    public Employee findById(UUID id) {
        return employees.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Employee not found: " + id));
    }

    @Transactional
    public Employee create(EmployeeRequest request) {
        if (employees.existsByEmployeeCode(request.employeeCode())) {
            throw new IllegalArgumentException("Employee code already exists");
        }
        if (!departments.existsById(request.departmentId())) {
            throw new IllegalArgumentException("Department not found");
        }

        Employee employee = new Employee();
        apply(employee, request);
        return employees.save(employee);
    }

    @Transactional
    public Employee update(UUID id, EmployeeRequest request) {
        Employee employee = findById(id);

        if (!employee.getEmployeeCode().equals(request.employeeCode())
                && employees.existsByEmployeeCode(request.employeeCode())) {
            throw new IllegalArgumentException("Employee code already exists");
        }
        if (!departments.existsById(request.departmentId())) {
            throw new IllegalArgumentException("Department not found");
        }

        apply(employee, request);
        return employees.save(employee);
    }

    public void delete(UUID id) {
        employees.delete(findById(id));
    }

    private void apply(Employee employee, EmployeeRequest request) {
        employee.setEmployeeCode(request.employeeCode());
        employee.setFirstName(request.firstName());
        employee.setLastName(request.lastName());
        employee.setEmail(request.email());
        employee.setPhone(request.phone());
        employee.setDepartmentId(request.departmentId());
        employee.setManagerId(request.managerId());
        employee.setJobTitle(request.jobTitle());
        employee.setHireDate(request.hireDate());
        employee.setEmploymentStatus(request.employmentStatus());
    }
}
