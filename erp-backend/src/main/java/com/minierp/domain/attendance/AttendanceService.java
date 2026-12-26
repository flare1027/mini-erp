package com.minierp.domain.attendance;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.domain.attendance.AttendanceDtos.AttendanceItem;
import com.minierp.domain.attendance.AttendanceDtos.MonthAttendance;
import com.minierp.domain.attendance.AttendanceDtos.MonthSummary;
import com.minierp.domain.attendance.AttendanceDtos.TeamStatus;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Objects;

@Service
@Transactional(readOnly = true)
public class AttendanceService {

    private final AttendanceMapper attendanceMapper;
    private final Clock clock;

    public AttendanceService(AttendanceMapper attendanceMapper, Clock clock) {
        this.attendanceMapper = attendanceMapper;
        this.clock = clock;
    }

    public AttendanceItem today(String userId) {
        return attendanceMapper.findDay(userId, LocalDate.now(clock));
    }

    @Transactional
    public AttendanceItem checkIn(String userId) {
        LocalDate today = LocalDate.now(clock);
        try {
            attendanceMapper.insertCheckIn(userId, today);
        } catch (DuplicateKeyException e) {
            // PK(USER_ID, WORK_DATE)가 하루 한 번 출근을 보장한다. 동시에 눌러도 한 건만 들어간다.
            throw new BusinessException(ErrorCode.DUPLICATED, "오늘은 이미 출근했습니다.");
        }
        return attendanceMapper.findDay(userId, today);
    }

    @Transactional
    public AttendanceItem checkOut(String userId) {
        LocalDate today = LocalDate.now(clock);
        if (attendanceMapper.updateCheckOut(userId, today) == 0) {
            AttendanceItem day = attendanceMapper.findDay(userId, today);
            throw new BusinessException(ErrorCode.INVALID_STATE,
                    day == null ? "출근 기록이 없습니다. 먼저 출근해 주세요." : "오늘은 이미 퇴근했습니다.");
        }
        return attendanceMapper.findDay(userId, today);
    }

    public MonthAttendance month(String userId, YearMonth month) {
        List<AttendanceItem> records = attendanceMapper.findRange(userId, month.atDay(1), month.atEndOfMonth());
        return new MonthAttendance(records, summarize(records));
    }

    public List<TeamStatus> team() {
        return attendanceMapper.findTeamStatus(LocalDate.now(clock));
    }

    static MonthSummary summarize(List<AttendanceItem> records) {
        int late = (int) records.stream().filter(r -> "Y".equals(r.lateYn())).count();
        List<BigDecimal> hours = records.stream().map(AttendanceItem::workHours).filter(Objects::nonNull).toList();
        BigDecimal total = hours.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal avg = hours.isEmpty() ? BigDecimal.ZERO
                : total.divide(BigDecimal.valueOf(hours.size()), 1, RoundingMode.HALF_UP);
        return new MonthSummary(records.size(), late, total, avg);
    }
}
