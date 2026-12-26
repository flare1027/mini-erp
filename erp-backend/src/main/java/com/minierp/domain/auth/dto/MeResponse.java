package com.minierp.domain.auth.dto;

import org.apache.ibatis.annotations.AutomapConstructor;

import java.time.LocalDate;
import java.util.List;

public record MeResponse(String userId, String userName, String email, String deptName, String positionName,
                         String parentDeptName, LocalDate hireDate, List<String> roles) {

    @AutomapConstructor
    public MeResponse(String userId, String userName, String email, String deptName, String positionName,
                      String parentDeptName, LocalDate hireDate) {
        this(userId, userName, email, deptName, positionName, parentDeptName, hireDate, List.of());
    }

    public MeResponse withRoles(List<String> roles) {
        return new MeResponse(userId, userName, email, deptName, positionName, parentDeptName, hireDate, roles);
    }
}
