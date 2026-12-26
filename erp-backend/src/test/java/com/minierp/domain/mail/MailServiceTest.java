package com.minierp.domain.mail;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.attachment.AttachmentService;
import com.minierp.domain.mail.MailDtos.MailInsert;
import com.minierp.domain.mail.MailDtos.MailSendRequest;
import com.minierp.domain.notification.NotificationService;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class MailServiceTest {

    private final MailMapper mapper = mock(MailMapper.class);
    private final AttachmentService attachments = mock(AttachmentService.class);
    private final MailService service = new MailService(mapper, mock(NotificationService.class), attachments);
    private final LoginUser hong = new LoginUser("hong", "홍길동", List.of("USER"));

    @Test
    void 메일을_보내면_첨부파일을_그_메일에_연결한다() {
        given(mapper.countActiveUsers(any())).willReturn(1L);
        given(mapper.insertMail(any())).willAnswer(inv -> {
            inv.<MailInsert>getArgument(0).setMailId(5L); // DB가 채워 주는 생성 키 흉내
            return 1;
        });

        service.send(hong, new MailSendRequest(List.of("park"), "자료", "첨부 확인 부탁드립니다.", List.of(1L, 2L)));

        verify(attachments).link(hong, AttachmentService.MAIL, 5L, List.of(1L, 2L));
    }

    @Test
    void 없는_사용자에게는_보낼_수_없고_첨부도_연결하지_않는다() {
        given(mapper.countActiveUsers(any())).willReturn(0L);

        assertThatThrownBy(() -> service.send(hong, new MailSendRequest(List.of("ghost"), "s", "c", List.of(1L))))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_INPUT);
        verify(attachments, never()).link(any(), any(), any(), any());
    }
}
