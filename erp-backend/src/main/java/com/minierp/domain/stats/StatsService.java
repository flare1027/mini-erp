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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@Transactional(readOnly = true)
public class StatsService {

    private final StatsMapper statsMapper;
    private final LeaveService leaveService;
    private final MailService mailService;
    private final ScheduleService scheduleService;
    private final BoardService boardService;

    public StatsService(StatsMapper statsMapper, LeaveService leaveService, MailService mailService,
                        ScheduleService scheduleService, BoardService boardService) {
        this.statsMapper = statsMapper;
        this.leaveService = leaveService;
        this.mailService = mailService;
        this.scheduleService = scheduleService;
        this.boardService = boardService;
    }

    public StatsSummary summary(int year) {
        return new StatsSummary(
                statsMapper.employeesByDept(),
                statsMapper.employeesByPosition(),
                statsMapper.leaveByMonth(year),
                statsMapper.leaveByStatus(year),
                statsMapper.projectsByStatus(),
                statsMapper.tasksByStatus(),
                statsMapper.postsByBoard());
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
                boardService.getPosts(BoardService.NOTICE, new PostSearchCondition(null, 1, 5)).content());
    }
}
