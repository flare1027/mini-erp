package com.minierp.domain.note;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class NoteDtos {

    private NoteDtos() {
    }

    public record NoteItem(Long noteId, String senderId, String senderName, String receiverId, String receiverName,
                           String content, LocalDateTime readAt, LocalDateTime createdAt) {
    }

    public record NoteSend(
            @NotEmpty @Size(max = 20) List<String> receiverIds,
            @NotBlank @Size(max = 1000) String content
    ) {
    }

    public record NoteSearchCondition(Integer page, Integer size) {
    }
}
