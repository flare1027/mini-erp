package com.minierp.domain.note;

import com.minierp.common.api.PageQuery;
import com.minierp.common.api.PageResponse;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.note.NoteDtos.NoteItem;
import com.minierp.domain.note.NoteDtos.NoteSearchCondition;
import com.minierp.domain.note.NoteDtos.NoteSend;
import com.minierp.domain.notification.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class NoteService {

    private static final int PREVIEW_LENGTH = 30;

    private final NoteMapper noteMapper;
    private final NotificationService notificationService;

    public NoteService(NoteMapper noteMapper, NotificationService notificationService) {
        this.noteMapper = noteMapper;
        this.notificationService = notificationService;
    }

    @Transactional
    public void send(LoginUser sender, NoteSend req) {
        List<String> receivers = req.receiverIds().stream().distinct().toList();
        if (receivers.contains(sender.userId())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "자기 자신에게는 쪽지를 보낼 수 없습니다.");
        }
        if (noteMapper.countActiveUsers(receivers) != receivers.size()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "받는 사람 중 없는 사용자가 있습니다.");
        }
        String preview = req.content().length() > PREVIEW_LENGTH
                ? req.content().substring(0, PREVIEW_LENGTH) + "…" : req.content();
        for (String receiverId : receivers) {
            noteMapper.insert(sender.userId(), receiverId, req.content());
            notificationService.notify(receiverId, NotificationService.NOTE,
                    sender.userName() + "님의 쪽지: " + preview, "/notes");
        }
    }

    public PageResponse<NoteItem> inbox(LoginUser user, NoteSearchCondition cond) {
        PageQuery page = page(cond);
        return PageResponse.of(noteMapper.findInbox(user.userId(), page.offset(), page.size()), page,
                noteMapper.countInbox(user.userId()));
    }

    public PageResponse<NoteItem> sent(LoginUser user, NoteSearchCondition cond) {
        PageQuery page = page(cond);
        return PageResponse.of(noteMapper.findSent(user.userId(), page.offset(), page.size()), page,
                noteMapper.countSent(user.userId()));
    }

    public long unreadCount(LoginUser user) {
        return noteMapper.countUnread(user.userId());
    }

    @Transactional
    public void read(LoginUser user, long noteId) {
        noteMapper.markRead(noteId, user.userId());
    }

    @Transactional
    public void delete(LoginUser user, long noteId) {
        if (noteMapper.deleteForUser(noteId, user.userId()) == 0) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "쪽지를 찾을 수 없습니다.");
        }
    }

    private static PageQuery page(NoteSearchCondition cond) {
        return new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 15 : cond.size());
    }
}
