package com.minierp.domain.notification;

import com.minierp.domain.notification.NotificationDtos.NotificationItem;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** 다른 도메인(결재·메일·쪽지·일정)이 같은 트랜잭션 안에서 호출해 알림을 남긴다. */
@Service
@Transactional(readOnly = true)
public class NotificationService {

    public static final String APPROVAL = "APPROVAL";
    public static final String MAIL = "MAIL";
    public static final String NOTE = "NOTE";
    public static final String SCHEDULE = "SCHEDULE";

    private static final int RECENT_LIMIT = 20;

    private final NotificationMapper notificationMapper;

    public NotificationService(NotificationMapper notificationMapper) {
        this.notificationMapper = notificationMapper;
    }

    @Transactional
    public void notify(String userId, String type, String message, String link) {
        notificationMapper.insert(userId, type, message, link);
    }

    public List<NotificationItem> recent(String userId) {
        return notificationMapper.findRecent(userId, RECENT_LIMIT);
    }

    public long unreadCount(String userId) {
        return notificationMapper.countUnread(userId);
    }

    @Transactional
    public void read(String userId, long notiId) {
        notificationMapper.markRead(notiId, userId);
    }

    @Transactional
    public void readAll(String userId) {
        notificationMapper.markAllRead(userId);
    }
}
