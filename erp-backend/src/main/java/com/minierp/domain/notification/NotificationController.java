package com.minierp.domain.notification;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.notification.NotificationDtos.NotificationItem;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ApiResponse<List<NotificationItem>> recent() {
        return ApiResponse.ok(notificationService.recent(CurrentUser.get().userId()));
    }

    @GetMapping("/unread-count")
    public ApiResponse<Long> unreadCount() {
        return ApiResponse.ok(notificationService.unreadCount(CurrentUser.get().userId()));
    }

    @PostMapping("/{notiId}/read")
    public ApiResponse<Void> read(@PathVariable long notiId) {
        notificationService.read(CurrentUser.get().userId(), notiId);
        return ApiResponse.ok();
    }

    @PostMapping("/read-all")
    public ApiResponse<Void> readAll() {
        notificationService.readAll(CurrentUser.get().userId());
        return ApiResponse.ok();
    }
}
