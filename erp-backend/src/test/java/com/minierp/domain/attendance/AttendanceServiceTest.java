package com.minierp.domain.attendance;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.domain.attendance.AttendanceDtos.AttendanceItem;
import com.minierp.domain.attendance.AttendanceDtos.MonthSummary;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DuplicateKeyException;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;

class AttendanceServiceTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 28);
    private final AttendanceMapper mapper = mock(AttendanceMapper.class);
    private AttendanceService service;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(TODAY.atTime(9, 0).atZone(ZoneId.of("Asia/Seoul")).toInstant(), ZoneId.of("Asia/Seoul"));
        service = new AttendanceService(mapper, clock);
    }

    @Test
    void 하루에_두_번_출근하면_DUPLICATED() {
        given(mapper.insertCheckIn("hong", TODAY)).willThrow(new DuplicateKeyException("PK"));

        assertThatThrownBy(() -> service.checkIn("hong"))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.DUPLICATED);
    }

    @Test
    void 출근_기록_없이_퇴근하면_안내_메시지와_INVALID_STATE() {
        given(mapper.updateCheckOut(eq("hong"), any())).willReturn(0);
        given(mapper.findDay("hong", TODAY)).willReturn(null);

        assertThatThrownBy(() -> service.checkOut("hong"))
                .hasMessageContaining("출근 기록이 없습니다")
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_STATE);
    }

    @Test
    void 월_요약은_지각일수와_퇴근한_날만으로_평균근무시간을_낸다() {
        List<AttendanceItem> records = List.of(
                item("8.5", "N"), item("9.5", "Y"), item(null, "N"));

        MonthSummary s = AttendanceService.summarize(records);

        assertThat(s.workDays()).isEqualTo(3);
        assertThat(s.lateDays()).isEqualTo(1);
        assertThat(s.totalHours()).isEqualByComparingTo("18.0");
        assertThat(s.avgHours()).isEqualByComparingTo("9.0");
    }

    private static AttendanceItem item(String hours, String late) {
        return new AttendanceItem(TODAY, LocalDateTime.now(), null, hours == null ? null : new BigDecimal(hours), late);
    }
}
