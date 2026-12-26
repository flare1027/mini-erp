package com.minierp.domain.expense;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.expense.ExpenseDtos.ExpenseCreate;
import com.minierp.domain.expense.ExpenseDtos.ExpenseHeader;
import com.minierp.domain.expense.ExpenseDtos.ExpenseInsert;
import com.minierp.domain.expense.ExpenseDtos.ExpenseLineInput;
import com.minierp.domain.attachment.AttachmentService;
import com.minierp.domain.notification.NotificationService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

class ExpenseServiceTest {

    private final ExpenseMapper mapper = mock(ExpenseMapper.class);
    private final NotificationService notifications = mock(NotificationService.class);
    private final ExpenseService service = new ExpenseService(mapper, notifications, mock(AttachmentService.class));
    private final LoginUser hong = new LoginUser("hong", "홍길동", List.of("USER"));
    private final LoginUser admin = new LoginUser("admin", "관리자", List.of("USER", "ADMIN"));

    @Test
    void 합계는_품목_금액을_서버에서_더해_저장하고_품목마다_줄번호를_매긴다() {
        given(mapper.countValidCategories(any())).willReturn(2);
        given(mapper.insertRequest(any())).willAnswer(inv -> {
            inv.<ExpenseInsert>getArgument(0).setRequestId(7L); // DB가 채워 주는 생성 키 흉내
            return 1;
        });

        service.request(hong, new ExpenseCreate("12월 회식", LocalDate.now().minusDays(1), "CORP_CARD", null, List.of(
                new ExpenseLineInput("MEAL", "저녁 식사", 120_000L),
                new ExpenseLineInput("TRAVEL", "택시", 18_500L)), null));

        ArgumentCaptor<ExpenseInsert> captor = ArgumentCaptor.forClass(ExpenseInsert.class);
        verify(mapper).insertRequest(captor.capture());
        assertThat(captor.getValue().getTotalAmount()).isEqualTo(138_500L);
        verify(mapper, times(2)).insertItem(anyLong(), anyInt(), any(), any(), anyLong());
    }

    @Test
    void 없는_지출_항목이면_INVALID_INPUT() {
        given(mapper.countValidCategories(any())).willReturn(0);

        assertThatThrownBy(() -> service.request(hong, new ExpenseCreate("t", LocalDate.now(), "CORP_CARD", null,
                List.of(new ExpenseLineInput("HACK", "x", 1L)), null)))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_INPUT);
        verify(mapper, never()).insertRequest(any());
    }

    @Test
    void 본인_지출결의서는_직접_승인할_수_없다() {
        given(mapper.findHeader(1L)).willReturn(header("admin"));

        assertThatThrownBy(() -> service.approve(admin, 1L))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
    }

    @Test
    void 승인하면_신청자에게_알림을_남긴다() {
        given(mapper.findHeader(1L)).willReturn(header("hong"));
        given(mapper.changeStatus(1L, "APPROVED", "admin", null)).willReturn(1);

        service.approve(admin, 1L);

        verify(notifications).notify(org.mockito.ArgumentMatchers.eq("hong"), any(), any(), any());
    }

    private static ExpenseHeader header(String userId) {
        return new ExpenseHeader(1L, userId, null, null, "회식", LocalDate.now(), "CORP_CARD", null, 10_000L,
                "REQUESTED", null, null, null, null, null, null, null, null, null);
    }
}
