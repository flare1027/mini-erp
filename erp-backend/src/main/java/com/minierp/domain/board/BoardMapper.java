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
                                 @Param("viewer") Viewer viewer, @Param("offset") long offset, @Param("size") int size);

    long countPosts(@Param("boardCode") String boardCode, @Param("keyword") String keyword,
                    @Param("viewer") Viewer viewer);

    /** viewer가 null이면 열람 권한을 따지지 않는다. */
    PostDetail findPost(@Param("boardCode") String boardCode, @Param("postId") long postId,
                        @Param("viewer") Viewer viewer);

    /** 직급 순위(POSITION.SORT_ORDER). 직급이 없으면 0. */
    int findPositionRank(@Param("userId") String userId);

    /** 보안 등급의 최소 열람 직급. 없는 등급이면 null. */
    Integer findSecurityRank(@Param("securityLevel") String securityLevel);

    /** 열람자 정보: 관리자 여부, 아이디, 직급 순위 */
    record Viewer(boolean admin, String userId, int rank) {
    }

    int increaseViewCount(@Param("postId") long postId);

    int insertPost(PostInsert post);

    int updatePost(@Param("postId") long postId, @Param("title") String title,
                   @Param("content") String content, @Param("pinnedYn") String pinnedYn,
                   @Param("securityLevel") String securityLevel);

    int softDeletePost(@Param("postId") long postId);
}
