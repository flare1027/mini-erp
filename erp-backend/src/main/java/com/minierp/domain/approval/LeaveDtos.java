package com.minierp.domain.approval;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class LeaveDtos {

    private LeaveDtos() {
    }

    public record LeaveItem(Long requestId, String userId, String userName, String deptName,
                            String leaveType, String leaveTypeName, LocalDate startDate, LocalDate endDate,
                            BigDecimal days, String reason, String status, String statusName,
                            String approverId, String approverName, LocalDateTime processedAt,
                            String rejectReason, LocalDateTime createdAt,
                            String remark, String positionName, LocalDate hireDate, String parentDeptName) {
    }

    public record LeaveRequestCreate(
            @NotBlank @Pattern(regexp = "ANNUAL|HALF_AM|HALF_PM|FAMILY|OFFICIAL|SICK|ETC") String leaveType,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @Size(max = 500) String reason,
            @Size(max = 500) String remark
    ) {
    }

    public record RejectRequest(@NotBlank @Size(max = 500) String reason) {
    }

    public record LeaveSearchCondition(String status, Integer page, Integer size) {
    }

    /** 이번 해 연차 현황. 기본 부여일수는 단순화해서 15일로 고정한다. */
    public record LeaveBalance(BigDecimal granted, BigDecimal used, BigDecimal pending, BigDecimal remaining) {
    }
}
