package com.minierp.domain.schedule;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleItem;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    /** month=2026-12 형식 */
    @GetMapping
    public ApiResponse<List<ScheduleItem>> month(@RequestParam YearMonth month) {
        return ApiResponse.ok(scheduleService.getMonth(CurrentUser.get(), month));
    }

    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody ScheduleRequest req) {
        scheduleService.create(CurrentUser.get(), req);
        return ApiResponse.ok();
    }

    @PutMapping("/{scheduleId}")
    public ApiResponse<Void> update(@PathVariable long scheduleId, @Valid @RequestBody ScheduleRequest req) {
        scheduleService.update(CurrentUser.get(), scheduleId, req);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{scheduleId}")
    public ApiResponse<Void> delete(@PathVariable long scheduleId) {
        scheduleService.delete(CurrentUser.get(), scheduleId);
        return ApiResponse.ok();
    }
}
