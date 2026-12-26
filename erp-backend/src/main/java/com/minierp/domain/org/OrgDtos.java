package com.minierp.domain.org;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class OrgDtos {

    private OrgDtos() {
    }

    public record DeptItem(String deptId, String parentId, String deptName, Integer depth, Integer memberCount) {
    }

    public record EmployeeListItem(String userId, String userName, String deptId, String deptName,
                                   String positionCode, String positionName, String email, String phone,
                                   LocalDate hireDate, String status, String roles, LocalDate retireDate) {
    }

    public record UserOption(String userId, String userName, String deptName, String positionName, String email) {
    }

    public record EmployeeSearchCondition(String keyword, String deptId, Integer page, Integer size) {
    }

    public record EmployeeUpdateRequest(
            String deptId,
            String positionCode,
            @Size(max = 20) String phone,
            LocalDate hireDate,
            @Pattern(regexp = "ACTIVE|LOCKED|RETIRED") String status,
            LocalDate retireDate,
            boolean admin
    ) {
    }
}
