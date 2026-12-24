package com.minierp.common.api;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ApiResponseTest {

    @Test
    void ok_응답은_success_true이고_error가_없다() {
        ApiResponse<String> res = ApiResponse.ok("hello");

        assertThat(res.success()).isTrue();
        assertThat(res.data()).isEqualTo("hello");
        assertThat(res.error()).isNull();
    }

    @Test
    void fail_응답은_에러코드와_메시지를_담는다() {
        ApiResponse<Void> res = ApiResponse.fail("C004", "없음");

        assertThat(res.success()).isFalse();
        assertThat(res.error().code()).isEqualTo("C004");
    }

    @Test
    void PageQuery는_범위를_보정하고_offset을_계산한다() {
        PageQuery q = new PageQuery(3, 500);

        assertThat(q.size()).isEqualTo(100);
        assertThat(q.offset()).isEqualTo(200);
    }

    @Test
    void PageResponse는_전체_페이지수를_올림으로_계산한다() {
        PageResponse<String> res = PageResponse.of(List.of("a"), new PageQuery(1, 20), 41);

        assertThat(res.totalPages()).isEqualTo(3);
    }
}
