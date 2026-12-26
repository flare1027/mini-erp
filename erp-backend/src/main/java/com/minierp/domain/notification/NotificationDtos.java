package com.minierp.domain.notification;

import java.time.LocalDateTime;

public final class NotificationDtos {

    private NotificationDtos() {
    }

    public record NotificationItem(Long notiId, String notiType, String message, String link, String readYn,
                                   LocalDateTime createdAt) {
    }
}
