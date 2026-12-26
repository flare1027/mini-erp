package com.minierp.domain.mail;

import com.minierp.domain.mail.MailDtos.MailDetail;
import com.minierp.domain.mail.MailDtos.MailInsert;
import com.minierp.domain.mail.MailDtos.MailListItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface MailMapper {

    int insertMail(MailInsert mail);

    int insertRecipient(@Param("mailId") long mailId, @Param("receiverId") String receiverId);

    long countActiveUsers(@Param("userIds") List<String> userIds);

    List<MailListItem> findInbox(@Param("userId") String userId, @Param("keyword") String keyword,
                                 @Param("offset") long offset, @Param("size") int size);

    long countInbox(@Param("userId") String userId, @Param("keyword") String keyword);

    List<MailListItem> findSent(@Param("userId") String userId, @Param("keyword") String keyword,
                                @Param("offset") long offset, @Param("size") int size);

    long countSent(@Param("userId") String userId, @Param("keyword") String keyword);

    /** 보낸 사람이거나 (삭제하지 않은) 받는 사람일 때만 조회된다. */
    MailDetail findReadable(@Param("mailId") long mailId, @Param("userId") String userId);

    int markRead(@Param("mailId") long mailId, @Param("userId") String userId);

    int deleteForReceiver(@Param("mailId") long mailId, @Param("userId") String userId);

    int deleteForSender(@Param("mailId") long mailId, @Param("userId") String userId);

    long countUnread(@Param("userId") String userId);
}
