package com.minierp.domain.approval;

import com.minierp.common.api.ApiResponse;
import com.minierp.common.api.PageResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.approval.LeaveDtos.LeaveBalance;
import com.minierp.domain.approval.LeaveDtos.LeaveItem;
import com.minierp.domain.approval.LeaveDtos.LeaveRequestCreate;
import com.minierp.domain.approval.LeaveDtos.LeaveSearchCondition;
import com.minierp.domain.approval.LeaveDtos.RejectRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/leave-requests")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @PostMapping
    public ApiResponse<Void> request(@Valid @RequestBody LeaveRequestCreate req) {
        leaveService.request(CurrentUser.get(), req);
        return ApiResponse.ok();
    }

    @GetMapping("/me")
    public ApiResponse<PageResponse<LeaveItem>> mine(LeaveSearchCondition cond) {
        return ApiResponse.ok(leaveService.getMine(CurrentUser.get(), cond));
    }

    @GetMapping("/me/balance")
    public ApiResponse<LeaveBalance> balance() {
        return ApiResponse.ok(leaveService.getBalance(CurrentUser.get().userId(), LocalDate.now().getYear()));
    }

    @PostMapping("/{requestId}/cancel")
    public ApiResponse<Void> cancel(@PathVariable long requestId) {
        leaveService.cancel(CurrentUser.get(), requestId);
        return ApiResponse.ok();
    }

    /** 결재함(관리자). 권한은 SecurityConfig에서 막는다. */
    @GetMapping("/pending")
    public ApiResponse<PageResponse<LeaveItem>> pending(LeaveSearchCondition cond) {
        return ApiResponse.ok(leaveService.getForApproval(cond));
    }

    @PostMapping("/{requestId}/approve")
    public ApiResponse<Void> approve(@PathVariable long requestId) {
        leaveService.approve(CurrentUser.get(), requestId);
        return ApiResponse.ok();
    }

    @PostMapping("/{requestId}/reject")
    public ApiResponse<Void> reject(@PathVariable long requestId, @Valid @RequestBody RejectRequest req) {
        leaveService.reject(CurrentUser.get(), requestId, req.reason());
        return ApiResponse.ok();
    }
}
