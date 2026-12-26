package com.minierp.domain.expense;

import com.minierp.common.api.PageQuery;
import com.minierp.common.api.PageResponse;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.expense.ExpenseDtos.ExpenseCreate;
import com.minierp.domain.expense.ExpenseDtos.ExpenseDetail;
import com.minierp.domain.expense.ExpenseDtos.ExpenseHeader;
import com.minierp.domain.expense.ExpenseDtos.ExpenseInsert;
import com.minierp.domain.expense.ExpenseDtos.ExpenseLineInput;
import com.minierp.domain.expense.ExpenseDtos.ExpenseListItem;
import com.minierp.domain.expense.ExpenseDtos.ExpenseSearchCondition;
import com.minierp.domain.attachment.AttachmentService;
import com.minierp.domain.notification.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.NumberFormat;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class ExpenseService {

    private final ExpenseMapper expenseMapper;
    private final NotificationService notificationService;
    private final AttachmentService attachmentService;

    public ExpenseService(ExpenseMapper expenseMapper, NotificationService notificationService,
                          AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
        this.expenseMapper = expenseMapper;
        this.notificationService = notificationService;
    }

    /** 합계는 클라이언트 값을 믿지 않고 품목 금액을 서버에서 다시 더한다. */
    @Transactional
    public long request(LoginUser user, ExpenseCreate req) {
        if (req.expenseDate().isAfter(LocalDate.now())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "지출일은 오늘 이후일 수 없습니다.");
        }
        List<String> categories = req.items().stream().map(ExpenseLineInput::category).distinct().toList();
        if (expenseMapper.countValidCategories(categories) != categories.size()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "지출 항목이 올바르지 않습니다.");
        }
        long total = req.items().stream().mapToLong(ExpenseLineInput::amount).sum();
        ExpenseInsert insert = new ExpenseInsert(user.userId(), req.title(), req.expenseDate(), req.payMethod(),
                total, req.purpose());
        expenseMapper.insertRequest(insert);
        for (int i = 0; i < req.items().size(); i++) {
            ExpenseLineInput item = req.items().get(i);
            expenseMapper.insertItem(insert.getRequestId(), i + 1, item.category(), item.description(), item.amount());
        }
        attachmentService.link(user, AttachmentService.EXPENSE, insert.getRequestId(), req.attachmentIds());
        return insert.getRequestId();
    }

    public PageResponse<ExpenseListItem> getMine(LoginUser user, ExpenseSearchCondition cond) {
        return search(user.userId(), cond.status(), cond);
    }

    public PageResponse<ExpenseListItem> getForApproval(ExpenseSearchCondition cond) {
        return search(null, cond.status() == null ? "REQUESTED" : cond.status(), cond);
    }

    public ExpenseDetail getDetail(LoginUser user, long requestId) {
        ExpenseHeader header = findOrThrow(requestId);
        if (!header.userId().equals(user.userId()) && !user.isAdmin()) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "본인 문서만 볼 수 있습니다.");
        }
        return new ExpenseDetail(header, expenseMapper.findItems(requestId));
    }

    @Transactional
    public void cancel(LoginUser user, long requestId) {
        ExpenseHeader header = findOrThrow(requestId);
        if (!header.userId().equals(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "본인 신청만 취소할 수 있습니다.");
        }
        if (expenseMapper.cancel(requestId, user.userId()) == 0) {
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
        ExpenseHeader header = findOrThrow(requestId);
        if (header.userId().equals(approver.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "본인 신청은 직접 결재할 수 없습니다.");
        }
        if (expenseMapper.changeStatus(requestId, status, approver.userId(), rejectReason) == 0) {
            throw new BusinessException(ErrorCode.INVALID_STATE, "이미 처리된 결재입니다.");
        }
        String amount = NumberFormat.getNumberInstance(Locale.KOREA).format(header.totalAmount());
        notificationService.notify(header.userId(), NotificationService.APPROVAL,
                "지출결의서 '" + header.title() + "'(" + amount + "원)이 "
                        + ("APPROVED".equals(status) ? "승인" : "반려") + "되었습니다.",
                "/approval/expenses");
    }

    private PageResponse<ExpenseListItem> search(String userId, String status, ExpenseSearchCondition cond) {
        PageQuery page = new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 10 : cond.size());
        return PageResponse.of(expenseMapper.findRequests(userId, status, page.offset(), page.size()), page,
                expenseMapper.countRequests(userId, status));
    }

    private ExpenseHeader findOrThrow(long requestId) {
        ExpenseHeader header = expenseMapper.findHeader(requestId);
        if (header == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "결재 문서를 찾을 수 없습니다.");
        }
        return header;
    }
}
