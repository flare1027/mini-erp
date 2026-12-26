package com.minierp.domain.expense;

import com.minierp.common.api.ApiResponse;
import com.minierp.common.api.PageResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.expense.ExpenseDtos.ExpenseCreate;
import com.minierp.domain.expense.ExpenseDtos.ExpenseDetail;
import com.minierp.domain.expense.ExpenseDtos.ExpenseListItem;
import com.minierp.domain.expense.ExpenseDtos.ExpenseSearchCondition;
import com.minierp.domain.expense.ExpenseDtos.RejectRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    public ApiResponse<Long> request(@Valid @RequestBody ExpenseCreate req) {
        return ApiResponse.ok(expenseService.request(CurrentUser.get(), req));
    }

    @GetMapping("/me")
    public ApiResponse<PageResponse<ExpenseListItem>> mine(ExpenseSearchCondition cond) {
        return ApiResponse.ok(expenseService.getMine(CurrentUser.get(), cond));
    }

    /** 관리자 전용(SecurityConfig) */
    @GetMapping("/pending")
    public ApiResponse<PageResponse<ExpenseListItem>> pending(ExpenseSearchCondition cond) {
        return ApiResponse.ok(expenseService.getForApproval(cond));
    }

    @GetMapping("/{requestId}")
    public ApiResponse<ExpenseDetail> detail(@PathVariable long requestId) {
        return ApiResponse.ok(expenseService.getDetail(CurrentUser.get(), requestId));
    }

    @PostMapping("/{requestId}/cancel")
    public ApiResponse<Void> cancel(@PathVariable long requestId) {
        expenseService.cancel(CurrentUser.get(), requestId);
        return ApiResponse.ok();
    }

    @PostMapping("/{requestId}/approve")
    public ApiResponse<Void> approve(@PathVariable long requestId) {
        expenseService.approve(CurrentUser.get(), requestId);
        return ApiResponse.ok();
    }

    @PostMapping("/{requestId}/reject")
    public ApiResponse<Void> reject(@PathVariable long requestId, @Valid @RequestBody RejectRequest req) {
        expenseService.reject(CurrentUser.get(), requestId, req.reason());
        return ApiResponse.ok();
    }
}
