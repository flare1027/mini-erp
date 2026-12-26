package com.minierp.domain.attachment;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class AttachmentServiceTest {

    @TempDir
    Path dir;

    private final AttachmentMapper mapper = mock(AttachmentMapper.class);
    private final LoginUser hong = new LoginUser("hong", "홍길동", List.of("USER"));

    @Test
    void 허용하지_않는_확장자는_INVALID_INPUT() {
        AttachmentService service = new AttachmentService(mapper, dir.toString());
        MockMultipartFile exe = new MockMultipartFile("file", "virus.exe", "application/octet-stream", new byte[]{1});

        assertThatThrownBy(() -> service.upload(hong, exe))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_INPUT);
        verify(mapper, never()).insert(any());
    }

    @Test
    void 경로가_섞인_파일명은_이름만_남긴다() {
        assertThat(AttachmentService.cleanName("..\\..\\etc/passwd.pdf")).isEqualTo("passwd.pdf");
    }

    @Test
    void 남의_파일이나_이미_연결된_파일을_연결하면_INVALID_INPUT() {
        AttachmentService service = new AttachmentService(mapper, dir.toString());
        given(mapper.link(anyString(), anyLong(), anyString(), any())).willReturn(1);

        assertThatThrownBy(() -> service.link(hong, AttachmentService.LEAVE, 3L, List.of(1L, 2L)))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_INPUT);
    }

    @Test
    void 메일_첨부는_받는_사람이_아니면_관리자도_볼_수_없다() {
        AttachmentService service = new AttachmentService(mapper, dir.toString());
        LoginUser admin = new LoginUser("admin", "관리자", List.of("USER", "ADMIN"));
        given(mapper.canReadMail(9L, "admin")).willReturn(false);

        assertThatThrownBy(() -> service.list(admin, AttachmentService.MAIL, 9L))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.FORBIDDEN);
    }

    @Test
    void 메일을_받은_사람은_첨부_목록을_볼_수_있다() {
        AttachmentService service = new AttachmentService(mapper, dir.toString());
        given(mapper.canReadMail(9L, "hong")).willReturn(true);
        given(mapper.findByRef(AttachmentService.MAIL, 9L)).willReturn(List.of());

        assertThat(service.list(hong, AttachmentService.MAIL, 9L)).isEmpty();
    }
}
