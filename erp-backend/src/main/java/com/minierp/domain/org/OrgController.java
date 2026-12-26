package com.minierp.domain.org;

import com.minierp.common.api.ApiResponse;
import com.minierp.common.api.PageResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.org.OrgDtos.DeptItem;
import com.minierp.domain.org.OrgDtos.EmployeeListItem;
import com.minierp.domain.org.OrgDtos.EmployeeSearchCondition;
import com.minierp.domain.org.OrgDtos.EmployeeUpdateRequest;
import com.minierp.domain.org.OrgDtos.UserOption;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class OrgController {

    private final OrgService orgService;

    public OrgController(OrgService orgService) {
        this.orgService = orgService;
    }

    @GetMapping("/api/org/depts")
    public ApiResponse<List<DeptItem>> depts() {
        return ApiResponse.ok(orgService.getDeptTree());
    }

    @GetMapping("/api/employees")
    public ApiResponse<PageResponse<EmployeeListItem>> employees(EmployeeSearchCondition cond) {
        return ApiResponse.ok(orgService.searchEmployees(cond));
    }

    @GetMapping("/api/employees/options")
    public ApiResponse<List<UserOption>> userOptions() {
        return ApiResponse.ok(orgService.getUserOptions());
    }

    @PutMapping("/api/admin/employees/{userId}")
    public ApiResponse<Void> updateEmployee(@PathVariable String userId, @Valid @RequestBody EmployeeUpdateRequest req) {
        orgService.updateEmployee(CurrentUser.get().userId(), userId, req);
        return ApiResponse.ok();
    }
}
