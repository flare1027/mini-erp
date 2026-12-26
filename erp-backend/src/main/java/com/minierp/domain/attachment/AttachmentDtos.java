package com.minierp.domain.attachment;

import java.time.LocalDateTime;

public final class AttachmentDtos {

    private AttachmentDtos() {
    }

    public record AttachmentItem(Long attachmentId, String originalName, String contentType, Long fileSize,
                                 LocalDateTime createdAt) {
    }

    public record AttachmentFile(Long attachmentId, String refType, Long refId, String originalName,
                                 String storedName, String contentType, Long fileSize, String uploaderId) {
    }

    /** INSERT 후 생성 키를 돌려받기 위한 홀더 */
    public static class AttachmentInsert {
        private Long attachmentId;
        private final String originalName;
        private final String storedName;
        private final String contentType;
        private final long fileSize;
        private final String uploaderId;

        public AttachmentInsert(String originalName, String storedName, String contentType, long fileSize,
                                String uploaderId) {
            this.originalName = originalName;
            this.storedName = storedName;
            this.contentType = contentType;
            this.fileSize = fileSize;
            this.uploaderId = uploaderId;
        }

        public Long getAttachmentId() { return attachmentId; }
        public void setAttachmentId(Long attachmentId) { this.attachmentId = attachmentId; }
        public String getOriginalName() { return originalName; }
        public String getStoredName() { return storedName; }
        public String getContentType() { return contentType; }
        public long getFileSize() { return fileSize; }
        public String getUploaderId() { return uploaderId; }
    }
}
