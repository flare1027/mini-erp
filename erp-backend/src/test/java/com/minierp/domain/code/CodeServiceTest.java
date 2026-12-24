package com.minierp.domain.code;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class CodeServiceTest {

    @Mock
    CodeMapper codeMapper;

    @InjectMocks
    CodeService codeService;

    @Test
    void 그룹이_있으면_사용중인_코드를_반환한다() {
        given(codeMapper.existsGroup("USE_YN")).willReturn(true);
        given(codeMapper.findActiveCodes("USE_YN"))
                .willReturn(List.of(new CodeDto("USE_YN", "Y", "사용", 1)));

        assertThat(codeService.getActiveCodes("USE_YN")).hasSize(1);
    }

    @Test
    void 그룹이_없으면_NOT_FOUND() {
        given(codeMapper.existsGroup("NOPE")).willReturn(false);

        assertThatThrownBy(() -> codeService.getActiveCodes("NOPE"))
                .isInstanceOf(BusinessException.class)
                .extracting(e -> ((BusinessException) e).getErrorCode())
                .isEqualTo(ErrorCode.NOT_FOUND);
    }
}
