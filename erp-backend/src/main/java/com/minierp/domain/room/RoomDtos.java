package com.minierp.domain.room;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class RoomDtos {

    private RoomDtos() {
    }

    public record RoomItem(String roomId, String roomName, String location, Integer capacity) {
    }

    public record ReservationItem(Long reservationId, String roomId, String roomName, String userId, String userName,
                                  String deptName, String title, LocalDateTime startAt, LocalDateTime endAt) {
    }

    public record ReservationCreate(
            @NotBlank String roomId,
            @NotBlank @Size(max = 200) String title,
            @NotNull LocalDateTime startAt,
            @NotNull LocalDateTime endAt
    ) {
    }
}
