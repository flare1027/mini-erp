package com.minierp.domain.stats;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.stats.StatsDtos.Dashboard;
import com.minierp.domain.stats.StatsDtos.StatsSummary;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    /** 관리자 전용(SecurityConfig: /api/stats/**) */
    @GetMapping("/api/stats/summary")
    public ApiResponse<StatsSummary> summary(@RequestParam(required = false) LocalDate from,
                                             @RequestParam(required = false) LocalDate to) {
        LocalDate today = LocalDate.now();
        return ApiResponse.ok(statsService.summary(
                from == null ? today.withDayOfYear(1) : from,
                to == null ? today.withMonth(12).withDayOfMonth(31) : to));
    }

    @GetMapping("/api/dashboard")
    public ApiResponse<Dashboard> dashboard() {
        return ApiResponse.ok(statsService.dashboard(CurrentUser.get()));
    }
}
