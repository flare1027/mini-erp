package com.minierp.domain.room;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.room.RoomDtos.ReservationCreate;
import com.minierp.domain.room.RoomDtos.ReservationItem;
import com.minierp.domain.room.RoomDtos.RoomItem;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    public ApiResponse<List<RoomItem>> rooms() {
        return ApiResponse.ok(roomService.rooms());
    }

    @GetMapping("/reservations")
    public ApiResponse<List<ReservationItem>> byDate(@RequestParam LocalDate date) {
        return ApiResponse.ok(roomService.byDate(date));
    }

    @GetMapping("/reservations/me")
    public ApiResponse<List<ReservationItem>> mine() {
        return ApiResponse.ok(roomService.myUpcoming(CurrentUser.get()));
    }

    @PostMapping("/reservations")
    public ApiResponse<Void> reserve(@Valid @RequestBody ReservationCreate req) {
        roomService.reserve(CurrentUser.get(), req);
        return ApiResponse.ok();
    }

    @DeleteMapping("/reservations/{reservationId}")
    public ApiResponse<Void> cancel(@PathVariable long reservationId) {
        roomService.cancel(CurrentUser.get(), reservationId);
        return ApiResponse.ok();
    }
}
