package com.minierp.domain.attendance;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class AttendanceDtos {

    private AttendanceDtos() {
    }

    /** workHours는 퇴근 전이면 null. lateYn은 09:00 이후 출근이면 Y. */
    public record AttendanceItem(LocalDate workDate, LocalDateTime checkIn, LocalDateTime checkOut,
                                 BigDecimal workHours, String lateYn) {
    }

    public record MonthSummary(int workDays, int lateDays, BigDecimal totalHours, BigDecimal avgHours) {
    }

    public record MonthAttendance(List<AttendanceItem> records, MonthSummary summary) {
    }

    /** status: WORKING(근무 중) / DONE(퇴근) / LEAVE(휴가) / ABSENT(미출근) */
    public record TeamStatus(String userId, String userName, String deptName, String positionName,
                             LocalDateTime checkIn, LocalDateTime checkOut, String status) {
    }
}
