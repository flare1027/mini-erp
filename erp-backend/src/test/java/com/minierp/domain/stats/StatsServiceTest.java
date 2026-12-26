package com.minierp.domain.stats;

import com.minierp.domain.stats.StatsDtos.YearlyHr;
import com.minierp.domain.stats.StatsDtos.YearlyHrRow;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class StatsServiceTest {

    @Test
    void 입사율_퇴사율은_평균_재직인원_기준으로_계산한다() {
        // 연초 10명, 입사 4명, 퇴사 2명 → 연말 12명, 평균 11명
        YearlyHr hr = StatsService.toYearlyHr(new YearlyHrRow(2026, 4L, 2L, 10L));

        assertThat(hr.headcountEnd()).isEqualTo(12);
        assertThat(hr.hireRate()).isEqualByComparingTo("36.4");
        assertThat(hr.retireRate()).isEqualByComparingTo("18.2");
    }

    @Test
    void 재직인원이_없으면_비율은_0이다() {
        YearlyHr hr = StatsService.toYearlyHr(new YearlyHrRow(2010, 0L, 0L, 0L));

        assertThat(hr.hireRate()).isEqualByComparingTo("0");
        assertThat(hr.retireRate()).isEqualByComparingTo("0");
    }
}
