package com.minierp.domain.stats;

import com.minierp.domain.approval.LeaveDtos.LeaveBalance;
import com.minierp.domain.attendance.AttendanceDtos.AttendanceItem;
import com.minierp.domain.room.RoomDtos.ReservationItem;
import com.minierp.domain.board.BoardDtos.PostListItem;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleItem;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class StatsDtos {

    private StatsDtos() {
    }

    public record LabelCount(String label, Long count) {
    }

    public record MonthlyLeave(String month, BigDecimal days, Long requestCount) {
    }

    public record YearlyHrRow(Integer year, Long hires, Long retires, Long headcountStart) {
    }

    /** 입사율·퇴사율 = 입사(퇴사) 인원 / 평균 재직 인원((연초+연말)/2) × 100 */
    public record YearlyHr(int year, long hires, long retires, long headcountStart, long headcountEnd,
                           BigDecimal hireRate, BigDecimal retireRate) {
    }

    public record AttendanceStat(Long records, Long lateCount, BigDecimal avgHours) {
    }

    public record StatsSummary(LocalDate from, LocalDate to,
                               List<LabelCount> employeesByDept, List<LabelCount> employeesByPosition,
                               List<MonthlyLeave> leaveByMonth, List<LabelCount> leaveByStatus,
                               List<LabelCount> projectsByStatus, List<LabelCount> tasksByStatus,
                               List<LabelCount> postsByBoard, List<YearlyHr> hrByYear,
                               AttendanceStat attendance) {
    }

    public record Dashboard(long myPendingLeaves, long approvalsWaiting, long unreadMails,
                            LeaveBalance leaveBalance, List<ScheduleItem> todaySchedules,
                            List<PostListItem> recentNotices, AttendanceItem todayAttendance,
                            long openTodos, long unreadNotes, long expenseApprovalsWaiting,
                            List<ReservationItem> myReservations) {
    }
}
