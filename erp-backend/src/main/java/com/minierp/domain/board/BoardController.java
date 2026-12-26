package com.minierp.domain.board;

import com.minierp.common.api.ApiResponse;
import com.minierp.common.api.PageResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.board.BoardDtos.PostDetail;
import com.minierp.domain.board.BoardDtos.PostListItem;
import com.minierp.domain.board.BoardDtos.PostRequest;
import com.minierp.domain.board.BoardDtos.PostSearchCondition;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/boards/{boardCode}/posts")
public class BoardController {

    private final BoardService boardService;

    public BoardController(BoardService boardService) {
        this.boardService = boardService;
    }

    @GetMapping
    public ApiResponse<PageResponse<PostListItem>> list(@PathVariable String boardCode, PostSearchCondition cond) {
        return ApiResponse.ok(boardService.getPosts(CurrentUser.get(), boardCode, cond));
    }

    @GetMapping("/{postId}")
    public ApiResponse<PostDetail> detail(@PathVariable String boardCode, @PathVariable long postId) {
        return ApiResponse.ok(boardService.getPost(CurrentUser.get(), boardCode, postId));
    }

    @PostMapping
    public ApiResponse<Long> create(@PathVariable String boardCode, @Valid @RequestBody PostRequest req) {
        return ApiResponse.ok(boardService.create(CurrentUser.get(), boardCode, req));
    }

    @PutMapping("/{postId}")
    public ApiResponse<Void> update(@PathVariable String boardCode, @PathVariable long postId,
                                    @Valid @RequestBody PostRequest req) {
        boardService.update(CurrentUser.get(), boardCode, postId, req);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{postId}")
    public ApiResponse<Void> delete(@PathVariable String boardCode, @PathVariable long postId) {
        boardService.delete(CurrentUser.get(), boardCode, postId);
        return ApiResponse.ok();
    }
}
