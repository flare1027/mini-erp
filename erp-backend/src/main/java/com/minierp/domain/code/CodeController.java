package com.minierp.domain.code;

import com.minierp.common.api.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/codes")
public class CodeController {

    private final CodeService codeService;

    public CodeController(CodeService codeService) {
        this.codeService = codeService;
    }

    @GetMapping("/{groupCode}")
    public ApiResponse<List<CodeDto>> getCodes(@PathVariable String groupCode) {
        return ApiResponse.ok(codeService.getActiveCodes(groupCode));
    }
}
