package com.minierp.domain.stats;

import com.minierp.domain.approval.LeaveDtos.LeaveBalance;
import com.minierp.domain.board.BoardDtos.PostListItem;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleItem;

import java.math.BigDecimal;
import java.util.List;

public final class StatsDtos {

    private StatsDtos() {
    }

    public record LabelCount(String label, Long count) {
    }

    public record MonthlyLeave(String month, BigDecimal days, Long requestCount) {
    }

    public record StatsSummary(List<LabelCount> employeesByDept, List<LabelCount> employeesByPosition,
                               List<MonthlyLeave> leaveByMonth, List<LabelCount> leaveByStatus,
                               List<LabelCount> projectsByStatus, List<LabelCount> tasksByStatus,
                               List<LabelCount> postsByBoard) {
    }

    public record Dashboard(long myPendingLeaves, long approvalsWaiting, long unreadMails,
                            LeaveBalance leaveBalance, List<ScheduleItem> todaySchedules,
                            List<PostListItem> recentNotices) {
    }
}
