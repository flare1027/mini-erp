package com.minierp.domain.stats;

import com.minierp.config.security.LoginUser;
import com.minierp.domain.approval.LeaveDtos.LeaveSearchCondition;
import com.minierp.domain.approval.LeaveService;
import com.minierp.domain.board.BoardDtos.PostSearchCondition;
import com.minierp.domain.board.BoardService;
import com.minierp.domain.mail.MailService;
import com.minierp.domain.schedule.ScheduleService;
import com.minierp.domain.stats.StatsDtos.Dashboard;
import com.minierp.domain.stats.StatsDtos.StatsSummary;
import com.minierp.domain.stats.StatsDtos.YearlyHr;
import com.minierp.domain.stats.StatsDtos.YearlyHrRow;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.domain.attendance.AttendanceService;
import com.minierp.domain.expense.ExpenseDtos.ExpenseSearchCondition;
import com.minierp.domain.expense.ExpenseService;
import com.minierp.domain.note.NoteService;
import com.minierp.domain.room.RoomService;
import com.minierp.domain.todo.TodoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Service
@Transactional(readOnly = true)
public class StatsService {

    private final StatsMapper statsMapper;
    private final LeaveService leaveService;
    private final MailService mailService;
    private final ScheduleService scheduleService;
    private final BoardService boardService;
    private final AttendanceService attendanceService;
    private final TodoService todoService;
    private final NoteService noteService;
    private final ExpenseService expenseService;
    private final RoomService roomService;

    public StatsService(StatsMapper statsMapper, LeaveService leaveService, MailService mailService,
                        ScheduleService scheduleService, BoardService boardService,
                        AttendanceService attendanceService, TodoService todoService, NoteService noteService,
                        ExpenseService expenseService, RoomService roomService) {
        this.statsMapper = statsMapper;
        this.leaveService = leaveService;
        this.mailService = mailService;
        this.scheduleService = scheduleService;
        this.boardService = boardService;
        this.attendanceService = attendanceService;
        this.todoService = todoService;
        this.noteService = noteService;
        this.expenseService = expenseService;
        this.roomService = roomService;
    }

    /** 월별 차트가 너무 길어지지 않게 기간은 최대 24개월로 제한한다. */
    static final int MAX_MONTHS = 24;
    /** 연도별 인사 지표는 최소 5년을 보여준다. */
    static final int MIN_HR_YEARS = 5;

    public StatsSummary summary(LocalDate from, LocalDate to) {
        if (to.isBefore(from)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "종료일이 시작일보다 빠릅니다.");
        }
        if (from.plusMonths(MAX_MONTHS).isBefore(to)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "기간은 최대 " + MAX_MONTHS + "개월까지 조회할 수 있습니다.");
        }
        int endYear = to.getYear();
        int startYear = Math.min(from.getYear(), endYear - MIN_HR_YEARS + 1);
        return new StatsSummary(
                from, to,
                statsMapper.employeesByDept(),
                statsMapper.employeesByPosition(),
                statsMapper.leaveByMonth(from, to),
                statsMapper.leaveByStatus(from, to),
                statsMapper.projectsByStatus(),
                statsMapper.tasksByStatus(),
                statsMapper.postsByBoard(),
                statsMapper.hrByYear(startYear, endYear).stream().map(StatsService::toYearlyHr).toList(),
                statsMapper.attendanceSummary(from, to));
    }

    static YearlyHr toYearlyHr(YearlyHrRow r) {
        long end = r.headcountStart() + r.hires() - r.retires();
        BigDecimal avg = BigDecimal.valueOf(r.headcountStart() + end).divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
        return new YearlyHr(r.year(), r.hires(), r.retires(), r.headcountStart(), end,
                rate(r.hires(), avg), rate(r.retires(), avg));
    }

    private static BigDecimal rate(long count, BigDecimal avg) {
        if (avg.signum() == 0) {
            return BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(count * 100L).divide(avg, 1, RoundingMode.HALF_UP);
    }

    public Dashboard dashboard(LoginUser user) {
        LocalDate today = LocalDate.now();
        long myPending = leaveService.getMine(user, new LeaveSearchCondition("REQUESTED", 1, 1)).totalElements();
        long approvals = user.isAdmin()
                ? leaveService.getForApproval(new LeaveSearchCondition("REQUESTED", 1, 1)).totalElements()
                : 0;
        return new Dashboard(
                myPending,
                approvals,
                mailService.unreadCount(user),
                leaveService.getBalance(user.userId(), today.getYear()),
                scheduleService.getDay(user, today),
                boardService.getPosts(user, BoardService.NOTICE, new PostSearchCondition(null, 1, 5)).content(),
                attendanceService.today(user.userId()),
                todoService.countOpen(user.userId()),
                noteService.unreadCount(user),
                user.isAdmin()
                        ? expenseService.getForApproval(new ExpenseSearchCondition("REQUESTED", 1, 1)).totalElements()
                        : 0,
                roomService.myUpcoming(user).stream().limit(3).toList());
    }
}
