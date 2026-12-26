package com.minierp.domain.approval;

import com.minierp.common.api.PageQuery;
import com.minierp.common.api.PageResponse;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.approval.LeaveDtos.LeaveBalance;
import com.minierp.domain.approval.LeaveDtos.LeaveInsert;
import com.minierp.domain.approval.LeaveDtos.LeaveItem;
import com.minierp.domain.approval.LeaveDtos.LeaveRequestCreate;
import com.minierp.domain.approval.LeaveDtos.LeaveSearchCondition;
import com.minierp.domain.attachment.AttachmentService;
import com.minierp.domain.notification.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;

@Service
@Transactional(readOnly = true)
public class LeaveService {

    static final BigDecimal ANNUAL_GRANTED = BigDecimal.valueOf(15);

    private final LeaveMapper leaveMapper;
    private final NotificationService notificationService;
    private final AttachmentService attachmentService;

    public LeaveService(LeaveMapper leaveMapper, NotificationService notificationService,
                        AttachmentService attachmentService) {
        this.leaveMapper = leaveMapper;
        this.notificationService = notificationService;
        this.attachmentService = attachmentService;
    }

    @Transactional
    public void request(LoginUser user, LeaveRequestCreate req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "종료일이 시작일보다 빠릅니다.");
        }
        boolean half = req.leaveType().startsWith("HALF");
        if (half && !req.startDate().equals(req.endDate())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "반차는 하루만 신청할 수 있습니다.");
        }
        BigDecimal days = half ? new BigDecimal("0.5") : BigDecimal.valueOf(countWeekdays(req.startDate(), req.endDate()));
        if (days.signum() == 0) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "주말만 포함된 기간은 신청할 수 없습니다.");
        }
        leaveMapper.lockUser(user.userId());
        if (leaveMapper.existsOverlap(user.userId(), req.startDate(), req.endDate())) {
            throw new BusinessException(ErrorCode.DUPLICATED, "기간이 겹치는 휴가 신청이 있습니다.");
        }
        if (deductsAnnual(req.leaveType())) {
            LeaveBalance balance = getBalance(user.userId(), req.startDate().getYear());
            if (balance.remaining().compareTo(days) < 0) {
                throw new BusinessException(ErrorCode.INVALID_STATE, "남은 연차가 부족합니다.");
            }
        }
        LeaveInsert insert = new LeaveInsert(user.userId(), req.leaveType(), req.startDate(), req.endDate(), days,
                req.reason(), req.remark());
        leaveMapper.insertLeave(insert);
        attachmentService.link(user, AttachmentService.LEAVE, insert.getRequestId(), req.attachmentIds());
    }

    public PageResponse<LeaveItem> getMine(LoginUser user, LeaveSearchCondition cond) {
        return search(user.userId(), cond.status(), cond);
    }

    public PageResponse<LeaveItem> getForApproval(LeaveSearchCondition cond) {
        String status = cond.status() == null ? "REQUESTED" : cond.status();
        return search(null, status, cond);
    }

    public LeaveBalance getBalance(String userId, int year) {
        BigDecimal used = leaveMapper.sumDays(userId, year, "APPROVED");
        BigDecimal pending = leaveMapper.sumDays(userId, year, "REQUESTED");
        return new LeaveBalance(ANNUAL_GRANTED, used, pending, ANNUAL_GRANTED.subtract(used).subtract(pending));
    }

    @Transactional
    public void cancel(LoginUser user, long requestId) {
        LeaveItem leave = findOrThrow(requestId);
        if (!leave.userId().equals(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "본인 신청만 취소할 수 있습니다.");
        }
        if (leaveMapper.cancel(requestId, user.userId()) == 0) {
            throw new BusinessException(ErrorCode.INVALID_STATE, "결재 대기 중인 건만 취소할 수 있습니다.");
        }
    }

    @Transactional
    public void approve(LoginUser approver, long requestId) {
        process(approver, requestId, "APPROVED", null);
    }

    @Transactional
    public void reject(LoginUser approver, long requestId, String reason) {
        process(approver, requestId, "REJECTED", reason);
    }

    private void process(LoginUser approver, long requestId, String status, String rejectReason) {
        LeaveItem leave = findOrThrow(requestId);
        if (leave.userId().equals(approver.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "본인 신청은 직접 결재할 수 없습니다.");
        }
        if (leaveMapper.changeStatus(requestId, status, approver.userId(), rejectReason) == 0) {
            throw new BusinessException(ErrorCode.INVALID_STATE, "이미 처리된 결재입니다.");
        }
        notificationService.notify(leave.userId(), NotificationService.APPROVAL,
                leave.startDate() + " " + (leave.leaveTypeName() == null ? "휴가" : leave.leaveTypeName()) + " 신청이 "
                        + ("APPROVED".equals(status) ? "승인" : "반려") + "되었습니다.",
                "/approval/leaves");
    }

    private PageResponse<LeaveItem> search(String userId, String status, LeaveSearchCondition cond) {
        PageQuery page = new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 10 : cond.size());
        return PageResponse.of(leaveMapper.findLeaves(userId, status, page.offset(), page.size()), page,
                leaveMapper.countLeaves(userId, status));
    }

    private LeaveItem findOrThrow(long requestId) {
        LeaveItem leave = leaveMapper.findLeave(requestId);
        if (leave == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "결재 문서를 찾을 수 없습니다.");
        }
        return leave;
    }

    /** 연차·반차만 연차에서 차감한다. 경조·공가·병가·기타는 별도 휴가로 본다. */
    static boolean deductsAnnual(String leaveType) {
        return "ANNUAL".equals(leaveType) || leaveType.startsWith("HALF");
    }

    /** 공휴일은 고려하지 않는다(백로그). */
    static long countWeekdays(LocalDate start, LocalDate end) {
        long count = 0;
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            DayOfWeek dow = d.getDayOfWeek();
            if (dow != DayOfWeek.SATURDAY && dow != DayOfWeek.SUNDAY) {
                count++;
            }
        }
        return count;
    }
}
