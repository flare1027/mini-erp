package com.minierp.common.api;

/**
 * 목록 조회 요청 파라미터. Mapper XML에서 offset/size로 OFFSET ... FETCH NEXT ... 페이징에 쓴다.
 */
public record PageQuery(int page, int size) {

    private static final int MAX_SIZE = 100;

    public PageQuery {
        if (page < 1) page = 1;
        if (size < 1) size = 20;
        if (size > MAX_SIZE) size = MAX_SIZE;
    }

    public long offset() {
        return (long) (page - 1) * size;
    }
}
