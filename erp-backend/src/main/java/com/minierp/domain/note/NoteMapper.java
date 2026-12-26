package com.minierp.domain.note;

import com.minierp.domain.note.NoteDtos.NoteItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface NoteMapper {

    long countActiveUsers(@Param("userIds") List<String> userIds);

    int insert(@Param("senderId") String senderId, @Param("receiverId") String receiverId,
               @Param("content") String content);

    List<NoteItem> findInbox(@Param("userId") String userId, @Param("offset") long offset, @Param("size") int size);

    long countInbox(@Param("userId") String userId);

    List<NoteItem> findSent(@Param("userId") String userId, @Param("offset") long offset, @Param("size") int size);

    long countSent(@Param("userId") String userId);

    long countUnread(@Param("userId") String userId);

    int markRead(@Param("noteId") long noteId, @Param("userId") String userId);

    /** 보낸 쪽/받는 쪽 삭제 표시를 따로 둔다. 상대방 쪽지함에는 그대로 남는다. */
    int deleteForUser(@Param("noteId") long noteId, @Param("userId") String userId);
}
