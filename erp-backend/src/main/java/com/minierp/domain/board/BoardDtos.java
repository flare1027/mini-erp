package com.minierp.domain.board;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class BoardDtos {

    private BoardDtos() {
    }

    public record PostListItem(Long postId, String boardCode, String title, String pinnedYn, Long viewCount,
                               String writerId, String writerName, LocalDateTime createdAt,
                               String securityLevel, String securityLevelName) {
    }

    public record PostDetail(Long postId, String boardCode, String title, String content, String pinnedYn,
                             Long viewCount, String writerId, String writerName,
                             LocalDateTime createdAt, LocalDateTime updatedAt,
                             String securityLevel, String securityLevelName) {
    }

    public record PostSearchCondition(String keyword, Integer page, Integer size) {
    }

    public record PostRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank @Size(max = 20000) String content,
            boolean pinned,
            @Pattern(regexp = "NORMAL|CONFIDENTIAL|SECRET") String securityLevel
    ) {
        public String securityLevelOrDefault() {
            return securityLevel == null || securityLevel.isBlank() ? "NORMAL" : securityLevel;
        }
    }

    /** INSERT 후 생성된 POST_ID를 받기 위한 가변 파라미터. */
    public static class PostInsert {
        private Long postId;
        private final String boardCode;
        private final String title;
        private final String content;
        private final String pinnedYn;
        private final String writerId;
        private final String securityLevel;

        public PostInsert(String boardCode, String title, String content, String pinnedYn, String writerId,
                          String securityLevel) {
            this.securityLevel = securityLevel;
            this.boardCode = boardCode;
            this.title = title;
            this.content = content;
            this.pinnedYn = pinnedYn;
            this.writerId = writerId;
        }

        public Long getPostId() { return postId; }
        public void setPostId(Long postId) { this.postId = postId; }
        public String getBoardCode() { return boardCode; }
        public String getTitle() { return title; }
        public String getContent() { return content; }
        public String getPinnedYn() { return pinnedYn; }
        public String getWriterId() { return writerId; }
        public String getSecurityLevel() { return securityLevel; }
    }
}
