package com.minierp.domain.mail;

import com.minierp.common.api.PageQuery;
import com.minierp.common.api.PageResponse;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.mail.MailDtos.MailDetail;
import com.minierp.domain.mail.MailDtos.MailInsert;
import com.minierp.domain.mail.MailDtos.MailListItem;
import com.minierp.domain.mail.MailDtos.MailSearchCondition;
import com.minierp.domain.mail.MailDtos.MailSendRequest;
import com.minierp.domain.attachment.AttachmentService;
import com.minierp.domain.notification.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class MailService {

    private final MailMapper mailMapper;
    private final NotificationService notificationService;

    private final AttachmentService attachmentService;

    public MailService(MailMapper mailMapper, NotificationService notificationService,
                       AttachmentService attachmentService) {
        this.mailMapper = mailMapper;
        this.notificationService = notificationService;
        this.attachmentService = attachmentService;
    }

    @Transactional
    public long send(LoginUser sender, MailSendRequest req) {
        List<String> receivers = req.receiverIds().stream().distinct().toList();
        if (mailMapper.countActiveUsers(receivers) != receivers.size()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "받는 사람 중 없는 사용자가 있습니다.");
        }
        MailInsert mail = new MailInsert(sender.userId(), req.subject(), req.content());
        mailMapper.insertMail(mail);
        attachmentService.link(sender, AttachmentService.MAIL, mail.getMailId(), req.attachmentIds());
        for (String receiverId : receivers) {
            mailMapper.insertRecipient(mail.getMailId(), receiverId);
            notificationService.notify(receiverId, NotificationService.MAIL,
                    sender.userName() + "님이 메일을 보냈습니다: " + req.subject(), "/mail/" + mail.getMailId());
        }
        return mail.getMailId();
    }

    public PageResponse<MailListItem> inbox(LoginUser user, MailSearchCondition cond) {
        PageQuery page = page(cond);
        return PageResponse.of(mailMapper.findInbox(user.userId(), cond.keyword(), page.offset(), page.size()),
                page, mailMapper.countInbox(user.userId(), cond.keyword()));
    }

    public PageResponse<MailListItem> sent(LoginUser user, MailSearchCondition cond) {
        PageQuery page = page(cond);
        return PageResponse.of(mailMapper.findSent(user.userId(), cond.keyword(), page.offset(), page.size()),
                page, mailMapper.countSent(user.userId(), cond.keyword()));
    }

    @Transactional
    public MailDetail read(LoginUser user, long mailId) {
        MailDetail mail = mailMapper.findReadable(mailId, user.userId());
        if (mail == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "메일을 찾을 수 없습니다.");
        }
        mailMapper.markRead(mailId, user.userId());
        return mail;
    }

    /** 받은 사람·보낸 사람 각자의 편지함에서만 지운다(상대방 편지함에는 남는다). */
    @Transactional
    public void delete(LoginUser user, long mailId) {
        int changed = mailMapper.deleteForReceiver(mailId, user.userId())
                + mailMapper.deleteForSender(mailId, user.userId());
        if (changed == 0) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "메일을 찾을 수 없습니다.");
        }
    }

    public long unreadCount(LoginUser user) {
        return mailMapper.countUnread(user.userId());
    }

    private static PageQuery page(MailSearchCondition cond) {
        return new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 15 : cond.size());
    }
}
