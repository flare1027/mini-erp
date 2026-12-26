package com.minierp.domain.auth.dto;

import org.apache.ibatis.annotations.AutomapConstructor;

import java.util.List;

public record MeResponse(String userId, String userName, String email, String deptName, String positionName,
                         List<String> roles) {

    @AutomapConstructor
    public MeResponse(String userId, String userName, String email, String deptName, String positionName) {
        this(userId, userName, email, deptName, positionName, List.of());
    }

    public MeResponse withRoles(List<String> roles) {
        return new MeResponse(userId, userName, email, deptName, positionName, roles);
    }
}
