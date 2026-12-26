package com.minierp.domain.attendance;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.attendance.AttendanceDtos.AttendanceItem;
import com.minierp.domain.attendance.AttendanceDtos.MonthAttendance;
import com.minierp.domain.attendance.AttendanceDtos.TeamStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;
import java.util.List;

@RestController
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    /** 오늘 출근 전이면 data가 null */
    @GetMapping("/api/attendance/today")
    public ApiResponse<AttendanceItem> today() {
        return ApiResponse.ok(attendanceService.today(CurrentUser.get().userId()));
    }

    @PostMapping("/api/attendance/check-in")
    public ApiResponse<AttendanceItem> checkIn() {
        return ApiResponse.ok(attendanceService.checkIn(CurrentUser.get().userId()));
    }

    @PostMapping("/api/attendance/check-out")
    public ApiResponse<AttendanceItem> checkOut() {
        return ApiResponse.ok(attendanceService.checkOut(CurrentUser.get().userId()));
    }

    @GetMapping("/api/attendance/me")
    public ApiResponse<MonthAttendance> month(@RequestParam YearMonth month) {
        return ApiResponse.ok(attendanceService.month(CurrentUser.get().userId(), month));
    }

    /** 관리자 전용(SecurityConfig: /api/admin/**) */
    @GetMapping("/api/admin/attendance/today")
    public ApiResponse<List<TeamStatus>> team() {
        return ApiResponse.ok(attendanceService.team());
    }
}
