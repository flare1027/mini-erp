package com.minierp.domain.mypage;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.domain.mypage.MypageDtos.PasswordChange;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.ArgumentMatchers.argThat;

class MypageServiceTest {

    private final MypageMapper mapper = mock(MypageMapper.class);
    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final MypageService service = new MypageService(mapper, encoder, Clock.systemDefaultZone());

    @Test
    void 현재_비밀번호가_틀리면_변경하지_않는다() {
        given(mapper.findPasswordHash("hong")).willReturn(encoder.encode("right-password"));

        assertThatThrownBy(() -> service.changePassword("hong", new PasswordChange("wrong-password", "new-password1")))
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_INPUT);
        verify(mapper, never()).updatePassword(any(), any());
    }

    @Test
    void 새_비밀번호는_해시로_저장한다() {
        given(mapper.findPasswordHash("hong")).willReturn(encoder.encode("right-password"));

        service.changePassword("hong", new PasswordChange("right-password", "new-password1"));

        verify(mapper).updatePassword(eq("hong"), argThat(hash -> encoder.matches("new-password1", hash)));
        assertThat(encoder.matches("new-password1", "new-password1")).isFalse();
    }
}
