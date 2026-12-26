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
import com.minierp.domain.board.BoardMapper.Viewer;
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

    /** 보안 등급이 내 직급보다 높은 글은 목록·건수에서 빠진다(SQL에서 거름). */
    public PageResponse<PostListItem> getPosts(LoginUser user, String boardCode, PostSearchCondition cond) {
        validateBoard(boardCode);
        Viewer viewer = viewer(user);
        PageQuery page = new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 15 : cond.size());
        List<PostListItem> content = boardMapper.findPosts(boardCode, cond.keyword(), viewer, page.offset(), page.size());
        return PageResponse.of(content, page, boardMapper.countPosts(boardCode, cond.keyword(), viewer));
    }

    /** 열람 권한이 없으면 글이 있다는 사실도 드러내지 않도록 NOT_FOUND로 응답한다. */
    @Transactional
    public PostDetail getPost(LoginUser user, String boardCode, long postId) {
        validateBoard(boardCode);
        PostDetail post = boardMapper.findPost(boardCode, postId, viewer(user));
        if (post == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "게시글을 찾을 수 없습니다.");
        }
        boardMapper.increaseViewCount(postId);
        return post;
    }

    @Transactional
    public long create(LoginUser user, String boardCode, PostRequest req) {
        validateBoard(boardCode);
        checkWritable(user, boardCode);
        String level = checkSecurityLevel(user, req);
        PostInsert insert = new PostInsert(boardCode, req.title(), req.content(), pinnedYn(user, req), user.userId(),
                level);
        boardMapper.insertPost(insert);
        return insert.getPostId();
    }

    @Transactional
    public void update(LoginUser user, String boardCode, long postId, PostRequest req) {
        validateBoard(boardCode);
        PostDetail post = findOrThrow(user, boardCode, postId);
        checkOwner(user, post);
        boardMapper.updatePost(postId, req.title(), req.content(), pinnedYn(user, req), checkSecurityLevel(user, req));
    }

    @Transactional
    public void delete(LoginUser user, String boardCode, long postId) {
        validateBoard(boardCode);
        PostDetail post = findOrThrow(user, boardCode, postId);
        checkOwner(user, post);
        boardMapper.softDeletePost(postId);
    }

    /** 열람 권한으로 거른 뒤 찾는다. 볼 수 없는 글은 수정·삭제 요청에도 NOT_FOUND로 응답해 존재를 숨긴다. */
    private PostDetail findOrThrow(LoginUser user, String boardCode, long postId) {
        PostDetail post = boardMapper.findPost(boardCode, postId, viewer(user));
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

    private Viewer viewer(LoginUser user) {
        return new Viewer(user.isAdmin(), user.userId(), user.isAdmin() ? Integer.MAX_VALUE : boardMapper.findPositionRank(user.userId()));
    }

    /** 내 직급보다 높은 등급으로는 쓸 수 없다(관리자 제외). 쓴 글을 본인이 못 보게 되는 일을 막는다. */
    private String checkSecurityLevel(LoginUser user, PostRequest req) {
        String level = req.securityLevelOrDefault();
        Integer required = boardMapper.findSecurityRank(level);
        if (required == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "보안 등급이 올바르지 않습니다.");
        }
        if (!user.isAdmin() && required > boardMapper.findPositionRank(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "내 직급보다 높은 보안 등급으로는 글을 쓸 수 없습니다.");
        }
        return level;
    }

    /** 상단 고정은 관리자만 쓸 수 있다. 일반 사용자가 보낸 값은 무시한다. */
    private static String pinnedYn(LoginUser user, PostRequest req) {
        return user.isAdmin() && req.pinned() ? "Y" : "N";
    }
}
