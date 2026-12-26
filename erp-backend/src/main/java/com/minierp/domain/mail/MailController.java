package com.minierp.domain.mail;

import com.minierp.common.api.ApiResponse;
import com.minierp.common.api.PageResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.mail.MailDtos.MailDetail;
import com.minierp.domain.mail.MailDtos.MailListItem;
import com.minierp.domain.mail.MailDtos.MailSearchCondition;
import com.minierp.domain.mail.MailDtos.MailSendRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mails")
public class MailController {

    private final MailService mailService;

    public MailController(MailService mailService) {
        this.mailService = mailService;
    }

    @PostMapping
    public ApiResponse<Long> send(@Valid @RequestBody MailSendRequest req) {
        return ApiResponse.ok(mailService.send(CurrentUser.get(), req));
    }

    @GetMapping("/inbox")
    public ApiResponse<PageResponse<MailListItem>> inbox(MailSearchCondition cond) {
        return ApiResponse.ok(mailService.inbox(CurrentUser.get(), cond));
    }

    @GetMapping("/sent")
    public ApiResponse<PageResponse<MailListItem>> sent(MailSearchCondition cond) {
        return ApiResponse.ok(mailService.sent(CurrentUser.get(), cond));
    }

    @GetMapping("/unread-count")
    public ApiResponse<Long> unreadCount() {
        return ApiResponse.ok(mailService.unreadCount(CurrentUser.get()));
    }

    @GetMapping("/{mailId}")
    public ApiResponse<MailDetail> read(@PathVariable long mailId) {
        return ApiResponse.ok(mailService.read(CurrentUser.get(), mailId));
    }

    @DeleteMapping("/{mailId}")
    public ApiResponse<Void> delete(@PathVariable long mailId) {
        mailService.delete(CurrentUser.get(), mailId);
        return ApiResponse.ok();
    }
}
