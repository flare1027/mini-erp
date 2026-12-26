package com.minierp.domain.board;

import com.minierp.domain.board.BoardDtos.PostDetail;
import com.minierp.domain.board.BoardDtos.PostInsert;
import com.minierp.domain.board.BoardDtos.PostListItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface BoardMapper {

    List<PostListItem> findPosts(@Param("boardCode") String boardCode, @Param("keyword") String keyword,
                                 @Param("offset") long offset, @Param("size") int size);

    long countPosts(@Param("boardCode") String boardCode, @Param("keyword") String keyword);

    PostDetail findPost(@Param("boardCode") String boardCode, @Param("postId") long postId);

    int increaseViewCount(@Param("postId") long postId);

    int insertPost(PostInsert post);

    int updatePost(@Param("postId") long postId, @Param("title") String title,
                   @Param("content") String content, @Param("pinnedYn") String pinnedYn);

    int softDeletePost(@Param("postId") long postId);
}
