package com.minierp.domain.board;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.board.BoardDtos.PostInsert;
import com.minierp.domain.board.BoardDtos.PostRequest;
import com.minierp.domain.board.BoardDtos.PostSearchCondition;
import com.minierp.domain.board.BoardMapper.Viewer;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class BoardServiceTest {

    private final BoardMapper mapper = mock(BoardMapper.class);
    private final BoardService service = new BoardService(mapper);
    private final LoginUser staff = new LoginUser("kang", "강도윤", List.of("USER"));   // 사원(순위 1)
    private final LoginUser admin = new LoginUser("admin", "관리자", List.of("USER", "ADMIN"));

    @Test
    void 사원은_극비_등급으로_글을_쓸_수_없다() {
        given(mapper.findSecurityRank("SECRET")).willReturn(5);
        given(mapper.findPositionRank("kang")).willReturn(1);

        assertThatThrownBy(() -> service.create(staff, "FREE", new PostRequest("t", "c", false, "SECRET")))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
        verify(mapper, never()).insertPost(any());
    }

    @Test
    void 등급을_비우면_일반으로_저장한다() {
        given(mapper.findSecurityRank("NORMAL")).willReturn(0);
        given(mapper.findPositionRank("kang")).willReturn(1);
        given(mapper.insertPost(any())).willAnswer(inv -> {
            inv.<PostInsert>getArgument(0).setPostId(3L); // DB가 채워 주는 생성 키 흉내
            return 1;
        });

        service.create(staff, "FREE", new PostRequest("t", "c", false, null));

        ArgumentCaptor<PostInsert> captor = ArgumentCaptor.forClass(PostInsert.class);
        verify(mapper).insertPost(captor.capture());
        assertThat(captor.getValue().getSecurityLevel()).isEqualTo("NORMAL");
    }

    @Test
    void 열람_권한이_없는_글은_없는_글처럼_NOT_FOUND이고_조회수도_올리지_않는다() {
        given(mapper.findPositionRank("kang")).willReturn(1);
        given(mapper.findPost(eq("FREE"), eq(7L), any())).willReturn(null); // SQL 조건에서 걸러짐

        assertThatThrownBy(() -> service.getPost(staff, "FREE", 7L))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.NOT_FOUND);
        verify(mapper).findPost("FREE", 7L, new Viewer(false, "kang", 1));
        verify(mapper, never()).increaseViewCount(anyLong());
    }

    @Test
    void 목록은_내_직급_순위로_거르고_관리자는_모두_본다() {
        given(mapper.findPositionRank("kang")).willReturn(1);

        service.getPosts(staff, "FREE", new PostSearchCondition(null, 1, 15));
        service.getPosts(admin, "FREE", new PostSearchCondition(null, 1, 15));

        verify(mapper).countPosts("FREE", null, new Viewer(false, "kang", 1));
        verify(mapper).countPosts("FREE", null, new Viewer(true, "admin", Integer.MAX_VALUE));
    }
}
