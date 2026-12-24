package com.minierp.domain.code;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CodeService {

    private final CodeMapper codeMapper;

    public CodeService(CodeMapper codeMapper) {
        this.codeMapper = codeMapper;
    }

    public List<CodeDto> getActiveCodes(String groupCode) {
        if (!codeMapper.existsGroup(groupCode)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "코드 그룹이 없습니다: " + groupCode);
        }
        return codeMapper.findActiveCodes(groupCode);
    }
}
