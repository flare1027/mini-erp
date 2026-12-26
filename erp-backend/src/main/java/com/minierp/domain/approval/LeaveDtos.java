package com.minierp.domain.approval;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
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
            @Size(max = 500) String remark,
            @Size(max = 5) List<Long> attachmentIds
    ) {
    }

    /** INSERT 후 생성 키를 돌려받기 위한 홀더 */
    public static class LeaveInsert {
        private Long requestId;
        private final String userId;
        private final String leaveType;
        private final LocalDate startDate;
        private final LocalDate endDate;
        private final BigDecimal days;
        private final String reason;
        private final String remark;

        public LeaveInsert(String userId, String leaveType, LocalDate startDate, LocalDate endDate, BigDecimal days,
                           String reason, String remark) {
            this.userId = userId;
            this.leaveType = leaveType;
            this.startDate = startDate;
            this.endDate = endDate;
            this.days = days;
            this.reason = reason;
            this.remark = remark;
        }

        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public String getUserId() { return userId; }
        public String getLeaveType() { return leaveType; }
        public LocalDate getStartDate() { return startDate; }
        public LocalDate getEndDate() { return endDate; }
        public BigDecimal getDays() { return days; }
        public String getReason() { return reason; }
        public String getRemark() { return remark; }
    }

    public record RejectRequest(@NotBlank @Size(max = 500) String reason) {
    }

    public record LeaveSearchCondition(String status, Integer page, Integer size) {
    }

    /** 이번 해 연차 현황. 기본 부여일수는 단순화해서 15일로 고정한다. */
    public record LeaveBalance(BigDecimal granted, BigDecimal used, BigDecimal pending, BigDecimal remaining) {
    }
}
