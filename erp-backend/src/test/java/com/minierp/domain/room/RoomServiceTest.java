package com.minierp.domain.room;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.room.RoomDtos.ReservationCreate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class RoomServiceTest {

    private static final LocalDateTime NOW = LocalDateTime.of(2026, 12, 28, 9, 0);
    private final RoomMapper mapper = mock(RoomMapper.class);
    private final LoginUser hong = new LoginUser("hong", "홍길동", List.of("USER"));
    private RoomService service;

    @BeforeEach
    void setUp() {
        ZoneId zone = ZoneId.of("Asia/Seoul");
        service = new RoomService(mapper, Clock.fixed(NOW.atZone(zone).toInstant(), zone));
    }

    @Test
    void 겹치는_시간에_예약하면_DUPLICATED이고_저장하지_않는다() {
        given(mapper.lockRoom("R01")).willReturn("R01");
        given(mapper.existsOverlap(any(), any(), any())).willReturn(true);

        assertThatThrownBy(() -> service.reserve(hong, req(NOW.withHour(10), NOW.withHour(11))))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.DUPLICATED);
        verify(mapper, never()).insertReservation(any(), any(), any(), any(), any());
    }

    @Test
    void 삼십분_단위가_아니면_INVALID_INPUT() {
        assertThatThrownBy(() -> service.reserve(hong, req(NOW.withHour(10).withMinute(15), NOW.withHour(11))))
                .hasMessageContaining("30분 단위");
    }

    @Test
    void 지난_시간은_예약할_수_없다() {
        assertThatThrownBy(() -> service.reserve(hong, req(NOW.minusHours(1), NOW)))
                .hasMessageContaining("지난 시간");
    }

    @Test
    void 운영시간_밖이면_INVALID_INPUT() {
        assertThatThrownBy(() -> service.reserve(hong, req(NOW.withHour(20), NOW.withHour(22))))
                .hasMessageContaining("08:00 ~ 21:00");
    }

    private static ReservationCreate req(LocalDateTime start, LocalDateTime end) {
        return new ReservationCreate("R01", "주간 회의", start, end);
    }
}
