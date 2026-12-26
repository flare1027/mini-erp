package com.minierp.domain.approval;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.approval.LeaveDtos.LeaveItem;
import com.minierp.domain.approval.LeaveDtos.LeaveRequestCreate;
import com.minierp.domain.approval.LeaveDtos.LeaveInsert;
import com.minierp.domain.attachment.AttachmentService;
import com.minierp.domain.notification.NotificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class LeaveServiceTest {

    @Mock
    LeaveMapper leaveMapper;

    @Mock
    NotificationService notificationService;

    @Mock
    AttachmentService attachmentService;

    @InjectMocks
    LeaveService leaveService;

    private final LoginUser hong = new LoginUser("hong", "홍길동", List.of("USER"));
    private final LoginUser admin = new LoginUser("admin", "관리자", List.of("USER", "ADMIN"));

    @Test
    void 주말은_휴가일수에서_빠진다() {
        // 2026-12-24(목) ~ 2026-12-28(월) → 목·금·월 = 3일
        assertThat(LeaveService.countWeekdays(LocalDate.of(2026, 12, 24), LocalDate.of(2026, 12, 28))).isEqualTo(3);
    }

    @Test
    void 신청자_행을_잠근_뒤_겹침을_검사해_동시_중복_신청을_막는다() {
        given(leaveMapper.existsOverlap(anyString(), any(), any())).willReturn(true);

        assertThatThrownBy(() -> leaveService.request(hong, new LeaveRequestCreate("ANNUAL",
                LocalDate.of(2026, 12, 24), LocalDate.of(2026, 12, 24), "연말", null, null)))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.DUPLICATED);
        InOrder order = inOrder(leaveMapper);
        order.verify(leaveMapper).lockUser("hong");
        order.verify(leaveMapper).existsOverlap(eq("hong"), any(), any());
        verify(leaveMapper, never()).insertLeave(any());
    }

    @Test
    void 연차_신청은_주말을_뺀_일수로_저장한다() {
        given(leaveMapper.existsOverlap(anyString(), any(), any())).willReturn(false);
        given(leaveMapper.sumDays(anyString(), anyInt(), anyString())).willReturn(BigDecimal.ZERO);

        leaveService.request(hong, new LeaveRequestCreate("ANNUAL",
                LocalDate.of(2026, 12, 24), LocalDate.of(2026, 12, 28), "연말", null, null));

        ArgumentCaptor<LeaveInsert> captor = ArgumentCaptor.forClass(LeaveInsert.class);
        verify(leaveMapper).insertLeave(captor.capture());
        assertThat(captor.getValue().getDays()).isEqualByComparingTo(BigDecimal.valueOf(3));
        assertThat(captor.getValue().getReason()).isEqualTo("연말");
    }

    @Test
    void 남은_연차보다_많이_신청하면_INVALID_STATE() {
        given(leaveMapper.existsOverlap(anyString(), any(), any())).willReturn(false);
        given(leaveMapper.sumDays("hong", 2026, "APPROVED")).willReturn(BigDecimal.valueOf(14));
        given(leaveMapper.sumDays("hong", 2026, "REQUESTED")).willReturn(BigDecimal.ZERO);

        assertThatThrownBy(() -> leaveService.request(hong, new LeaveRequestCreate("ANNUAL",
                LocalDate.of(2026, 12, 24), LocalDate.of(2026, 12, 28), null, null, null)))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_STATE);
        verify(leaveMapper, never()).insertLeave(any());
    }

    @Test
    void 경조_휴가는_연차_잔여와_무관하게_신청된다() {
        given(leaveMapper.existsOverlap(anyString(), any(), any())).willReturn(false);

        leaveService.request(hong, new LeaveRequestCreate("FAMILY",
                LocalDate.of(2026, 12, 24), LocalDate.of(2026, 12, 28), "결혼", "청첩장 첨부", List.of(10L)));

        verify(leaveMapper, never()).sumDays(any(), anyInt(), any());
        ArgumentCaptor<LeaveInsert> captor = ArgumentCaptor.forClass(LeaveInsert.class);
        verify(leaveMapper).insertLeave(captor.capture());
        assertThat(captor.getValue().getLeaveType()).isEqualTo("FAMILY");
        assertThat(captor.getValue().getRemark()).isEqualTo("청첩장 첨부");
        verify(attachmentService).link(eq(hong), eq(AttachmentService.LEAVE), any(), eq(List.of(10L)));
    }

    @Test
    void 이미_처리된_결재를_다시_승인하면_INVALID_STATE() {
        given(leaveMapper.findLeave(1L)).willReturn(leave("hong"));
        given(leaveMapper.changeStatus(1L, "APPROVED", "admin", null)).willReturn(0);

        assertThatThrownBy(() -> leaveService.approve(admin, 1L))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_STATE);
    }

    @Test
    void 본인_신청은_직접_결재할_수_없다() {
        given(leaveMapper.findLeave(1L)).willReturn(leave("admin"));

        assertThatThrownBy(() -> leaveService.approve(admin, 1L))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
        verify(leaveMapper, never()).changeStatus(any(Long.class), any(), any(), any());
    }

    private static LeaveItem leave(String userId) {
        return new LeaveItem(1L, userId, null, null, "ANNUAL", null, LocalDate.of(2026, 12, 24),
                LocalDate.of(2026, 12, 24), BigDecimal.ONE, null, "REQUESTED", null, null, null, null, null, null,
                null, null, null, null);
    }
}
