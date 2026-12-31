package com.employee.management.service;

import com.employee.management.dto.DepartmentRequest;
import com.employee.management.entity.Department;
import com.employee.management.repository.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class DepartmentService {
    private final DepartmentRepository departments;

    public DepartmentService(DepartmentRepository departments) {
        this.departments = departments;
    }

    public List<Department> findAll() {
        return departments.findAll();
    }

    public Department findById(UUID id) {
        return departments.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Department not found: " + id));
    }

    @Transactional
    public Department create(DepartmentRequest request) {
        if (departments.existsByDepartmentNameIgnoreCase(request.departmentName())) {
            throw new IllegalArgumentException("Department name already exists");
        }
        Department department = new Department();
        department.setDepartmentName(request.departmentName());
        department.setDescription(request.description());
        return departments.save(department);
    }

    @Transactional
    public Department update(UUID id, DepartmentRequest request) {
        Department department = findById(id);
        department.setDepartmentName(request.departmentName());
        department.setDescription(request.description());
        return departments.save(department);
    }

    public void delete(UUID id) {
        departments.delete(findById(id));
    }
}
