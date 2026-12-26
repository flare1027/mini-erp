package com.minierp.domain.board;

import com.minierp.common.api.PageQuery;
import com.minierp.common.api.PageResponse;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.board.BoardDtos.PostDetail;
import com.minierp.domain.board.BoardDtos.PostInsert;
import com.minierp.domain.board.BoardDtos.PostListItem;
import com.minierp.domain.board.BoardDtos.PostRequest;
import com.minierp.domain.board.BoardDtos.PostSearchCondition;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class BoardService {

    public static final String NOTICE = "NOTICE";
    private static final Set<String> BOARDS = Set.of(NOTICE, "FREE");

    private final BoardMapper boardMapper;

    public BoardService(BoardMapper boardMapper) {
        this.boardMapper = boardMapper;
    }

    public PageResponse<PostListItem> getPosts(String boardCode, PostSearchCondition cond) {
        validateBoard(boardCode);
        PageQuery page = new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 15 : cond.size());
        List<PostListItem> content = boardMapper.findPosts(boardCode, cond.keyword(), page.offset(), page.size());
        return PageResponse.of(content, page, boardMapper.countPosts(boardCode, cond.keyword()));
    }

    @Transactional
    public PostDetail getPost(String boardCode, long postId) {
        validateBoard(boardCode);
        PostDetail post = findOrThrow(boardCode, postId);
        boardMapper.increaseViewCount(postId);
        return post;
    }

    @Transactional
    public long create(LoginUser user, String boardCode, PostRequest req) {
        validateBoard(boardCode);
        checkWritable(user, boardCode);
        PostInsert insert = new PostInsert(boardCode, req.title(), req.content(), pinnedYn(user, req), user.userId());
        boardMapper.insertPost(insert);
        return insert.getPostId();
    }

    @Transactional
    public void update(LoginUser user, String boardCode, long postId, PostRequest req) {
        validateBoard(boardCode);
        PostDetail post = findOrThrow(boardCode, postId);
        checkOwner(user, post);
        boardMapper.updatePost(postId, req.title(), req.content(), pinnedYn(user, req));
    }

    @Transactional
    public void delete(LoginUser user, String boardCode, long postId) {
        validateBoard(boardCode);
        PostDetail post = findOrThrow(boardCode, postId);
        checkOwner(user, post);
        boardMapper.softDeletePost(postId);
    }

    private PostDetail findOrThrow(String boardCode, long postId) {
        PostDetail post = boardMapper.findPost(boardCode, postId);
        if (post == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "게시글을 찾을 수 없습니다.");
        }
        return post;
    }

    private static void validateBoard(String boardCode) {
        if (!BOARDS.contains(boardCode)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "게시판을 찾을 수 없습니다.");
        }
    }

    private static void checkWritable(LoginUser user, String boardCode) {
        if (NOTICE.equals(boardCode) && !user.isAdmin()) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "공지사항은 관리자만 작성할 수 있습니다.");
        }
    }

    private static void checkOwner(LoginUser user, PostDetail post) {
        if (!user.isAdmin() && !post.writerId().equals(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "작성자만 수정·삭제할 수 있습니다.");
        }
    }

    /** 상단 고정은 관리자만 쓸 수 있다. 일반 사용자가 보낸 값은 무시한다. */
    private static String pinnedYn(LoginUser user, PostRequest req) {
        return user.isAdmin() && req.pinned() ? "Y" : "N";
    }
}
