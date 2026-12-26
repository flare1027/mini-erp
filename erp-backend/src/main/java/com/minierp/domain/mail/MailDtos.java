package com.minierp.domain.mail;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class MailDtos {

    private MailDtos() {
    }

    /** 받은편지함/보낸편지함 공용. 받은편지함은 readAt, 보낸편지함은 receivers를 쓴다. */
    public record MailListItem(Long mailId, String subject, String senderId, String senderName,
                               String receivers, LocalDateTime sentAt, LocalDateTime readAt, String preview,
                               int attachmentCount) {
    }

    public record MailDetail(Long mailId, String subject, String content, String senderId, String senderName,
                             String receivers, LocalDateTime sentAt) {
    }

    public record MailSendRequest(
            @NotEmpty @Size(max = 20) List<@NotBlank String> receiverIds,
            @NotBlank @Size(max = 200) String subject,
            @NotBlank @Size(max = 20000) String content,
            @Size(max = 5) List<Long> attachmentIds
    ) {
    }

    public record MailSearchCondition(String keyword, Integer page, Integer size) {
    }

    public static class MailInsert {
        private Long mailId;
        private final String senderId;
        private final String subject;
        private final String content;

        public MailInsert(String senderId, String subject, String content) {
            this.senderId = senderId;
            this.subject = subject;
            this.content = content;
        }

        public Long getMailId() { return mailId; }
        public void setMailId(Long mailId) { this.mailId = mailId; }
        public String getSenderId() { return senderId; }
        public String getSubject() { return subject; }
        public String getContent() { return content; }
    }
}
