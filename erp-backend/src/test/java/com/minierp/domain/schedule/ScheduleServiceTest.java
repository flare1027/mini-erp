package com.minierp.domain.schedule;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.notification.NotificationService;
import com.minierp.domain.schedule.ScheduleDtos.AttendeeRow;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleInsert;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRequest;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRow;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.ArgumentMatchers.startsWith;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willAnswer;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class ScheduleServiceTest {

    private final ScheduleMapper mapper = mock(ScheduleMapper.class);
    private final NotificationService notificationService = mock(NotificationService.class);
    private final ScheduleService service = new ScheduleService(mapper, notificationService);
    private final LoginUser park = new LoginUser("park", "박대리", List.of("USER"));
    private final LoginUser choi = new LoginUser("choi", "최주임", List.of("USER"));

    private static final LocalDateTime START = LocalDateTime.of(2026, 12, 28, 16, 0);

    private static ScheduleRequest req(Long projectId, List<String> attendees) {
        return new ScheduleRequest("PERSONAL", "코드 리뷰", null, START, START.plusHours(1), projectId, attendees);
    }

    private void stubInsert(long id) {
        willAnswer(inv -> {
            inv.<ScheduleInsert>getArgument(0).setScheduleId(id);
            return 1;
        }).given(mapper).insert(any());
    }

    @Test
    void 같은_제목_같은_시각_일정은_잠금_뒤_검사해서_중복_등록을_막는다() {
        given(mapper.existsSame(eq("park"), any(), isNull())).willReturn(true);

        assertThatThrownBy(() -> service.create(park, req(null, null)))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.DUPLICATED);
        InOrder order = inOrder(mapper);
        order.verify(mapper).lockOwner("park");
        order.verify(mapper).existsSame(eq("park"), any(), isNull());
        verify(mapper, never()).insert(any());
    }

    @Test
    void 참여자를_저장하고_본인은_빼고_알림을_보낸다() {
        given(mapper.countActiveUsers(List.of("choi", "kang"))).willReturn(2);
        stubInsert(7);

        service.create(park, req(null, List.of("choi", "park", "kang", "choi")));

        verify(mapper).insertAttendee(7L, "choi");
        verify(mapper).insertAttendee(7L, "kang");
        verify(mapper, never()).insertAttendee(anyLong(), eq("park"));
        verify(notificationService).notify(eq("choi"), eq(NotificationService.SCHEDULE),
                startsWith("박대리님이 일정에 추가했습니다: 코드 리뷰"), eq("/schedules?month=2026-12"));
        verify(notificationService).notify(eq("kang"), anyString(), anyString(), anyString());
    }

    @Test
    void 퇴사자나_없는_사용자는_참여자로_넣을_수_없다() {
        given(mapper.countActiveUsers(List.of("choi", "ghost"))).willReturn(1);

        assertThatThrownBy(() -> service.create(park, req(null, List.of("choi", "ghost"))))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_INPUT);
        verify(mapper, never()).insert(any());
    }

    @Test
    void 없는_프로젝트는_연결할_수_없다() {
        given(mapper.existsProject(99L)).willReturn(false);

        assertThatThrownBy(() -> service.create(park, req(99L, null)))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_INPUT);
    }

    @Test
    void 수정할_때는_새로_추가된_참여자에게만_알린다() {
        given(mapper.findById(7L)).willReturn(new ScheduleRow(7L, "PERSONAL", "코드 리뷰", null, START,
                START.plusHours(1), "park", "박대리", null, null));
        given(mapper.findAttendees(List.of(7L))).willReturn(List.of(new AttendeeRow(7L, "choi", "최주임")));
        given(mapper.countActiveUsers(List.of("choi", "kang"))).willReturn(2);

        service.update(park, 7L, req(null, List.of("choi", "kang")));

        verify(notificationService).notify(eq("kang"), anyString(), anyString(), anyString());
        verify(notificationService, never()).notify(eq("choi"), anyString(), anyString(), anyString());
    }

    @Test
    void 참여자는_일정을_수정할_수_없다() {
        given(mapper.findById(7L)).willReturn(new ScheduleRow(7L, "PERSONAL", "코드 리뷰", null, START,
                START.plusHours(1), "park", "박대리", null, null));

        assertThatThrownBy(() -> service.update(choi, 7L, req(null, null)))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
        verify(mapper, never()).update(anyLong(), any());
    }
}
