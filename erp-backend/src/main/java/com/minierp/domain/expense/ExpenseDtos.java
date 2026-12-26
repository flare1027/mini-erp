package com.minierp.domain.expense;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class ExpenseDtos {

    private ExpenseDtos() {
    }

    public record ExpenseListItem(Long requestId, String userId, String userName, String deptName, String title,
                                  LocalDate expenseDate, String payMethod, String payMethodName, Long totalAmount,
                                  String status, String statusName, String approverName, LocalDateTime processedAt,
                                  String rejectReason, LocalDateTime createdAt) {
    }

    public record ExpenseHeader(Long requestId, String userId, String userName, String deptName, String title,
                                LocalDate expenseDate, String payMethod, String payMethodName, Long totalAmount,
                                String status, String statusName, String approverName, LocalDateTime processedAt,
                                String rejectReason, LocalDateTime createdAt,
                                String purpose, String positionName, String parentDeptName, LocalDate hireDate) {
    }

    public record ExpenseLine(Integer lineNo, String category, String categoryName, String description, Long amount) {
    }

    public record ExpenseDetail(ExpenseHeader header, List<ExpenseLine> items) {
    }

    public record ExpenseLineInput(
            @NotBlank String category,
            @NotBlank @Size(max = 200) String description,
            @NotNull @Positive @Max(100_000_000) Long amount
    ) {
    }

    public record ExpenseCreate(
            @NotBlank @Size(max = 200) String title,
            @NotNull LocalDate expenseDate,
            @NotBlank @Pattern(regexp = "CORP_CARD|PERSONAL|TRANSFER") String payMethod,
            @Size(max = 1000) String purpose,
            @NotEmpty @Size(max = 20) List<@Valid ExpenseLineInput> items,
            @Size(max = 5) List<Long> attachmentIds
    ) {
    }

    public record ExpenseSearchCondition(String status, Integer page, Integer size) {
    }

    public record RejectRequest(@NotBlank @Size(max = 500) String reason) {
    }

    /** INSERT 후 생성된 REQUEST_ID를 돌려받기 위한 홀더 */
    public static class ExpenseInsert {
        private Long requestId;
        private final String userId;
        private final String title;
        private final LocalDate expenseDate;
        private final String payMethod;
        private final long totalAmount;
        private final String purpose;

        public ExpenseInsert(String userId, String title, LocalDate expenseDate, String payMethod, long totalAmount,
                             String purpose) {
            this.userId = userId;
            this.title = title;
            this.expenseDate = expenseDate;
            this.payMethod = payMethod;
            this.totalAmount = totalAmount;
            this.purpose = purpose;
        }

        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public String getUserId() { return userId; }
        public String getTitle() { return title; }
        public LocalDate getExpenseDate() { return expenseDate; }
        public String getPayMethod() { return payMethod; }
        public long getTotalAmount() { return totalAmount; }
        public String getPurpose() { return purpose; }
    }
}
