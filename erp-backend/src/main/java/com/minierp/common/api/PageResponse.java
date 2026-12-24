package com.minierp.common.api;

import java.util.List;

/** 목록 조회 응답. page는 1부터 시작한다. */
public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <T> PageResponse<T> of(List<T> content, PageQuery query, long totalElements) {
        int totalPages = (int) Math.ceil((double) totalElements / query.size());
        return new PageResponse<>(content, query.page(), query.size(), totalElements, totalPages);
    }
}
