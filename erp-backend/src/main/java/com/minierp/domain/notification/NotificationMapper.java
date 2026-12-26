package com.minierp.domain.notification;

import com.minierp.domain.notification.NotificationDtos.NotificationItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface NotificationMapper {

    int insert(@Param("userId") String userId, @Param("type") String type, @Param("message") String message,
               @Param("link") String link);

    List<NotificationItem> findRecent(@Param("userId") String userId, @Param("limit") int limit);

    long countUnread(@Param("userId") String userId);

    int markRead(@Param("notiId") long notiId, @Param("userId") String userId);

    int markAllRead(@Param("userId") String userId);
}
