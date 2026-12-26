package com.minierp.domain.mypage;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;

public final class MypageDtos {

    private MypageDtos() {
    }

    public record MyProfile(String userId, String userName, String email, String phone, String deptName,
                            String parentDeptName, String positionName, LocalDate hireDate,
                            LocalDateTime createdAt, LocalDateTime lastLoginAt) {
    }

    /** 나의 활동: 이번 해/이번 달 기준 숫자 요약 */
    public record MyActivity(Long postCount, Long mailSent, Long mailReceived, Long leaveDaysUsed,
                             Long attendanceDaysThisMonth, Long lateDaysThisMonth, Long openTodos,
                             Long upcomingReservations, Long expenseRequested) {
    }

    public record ProfileUpdate(
            @NotBlank @Size(max = 50) String userName,
            @Email @Size(max = 100) String email,
            @Pattern(regexp = "^$|^[0-9-]{9,20}$", message = "전화번호 형식이 올바르지 않습니다.") String phone
    ) {
    }

    public record PasswordChange(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 64) String newPassword
    ) {
    }
}
