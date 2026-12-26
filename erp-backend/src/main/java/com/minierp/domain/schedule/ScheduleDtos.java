package com.minierp.domain.schedule;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class ScheduleDtos {

    private ScheduleDtos() {
    }

    public record ScheduleItem(Long scheduleId, String scope, String title, String memo,
                               LocalDateTime startAt, LocalDateTime endAt, String ownerId, String ownerName) {
    }

    public record ScheduleRequest(
            @NotBlank @Pattern(regexp = "PERSONAL|COMPANY") String scope,
            @NotBlank @Size(max = 200) String title,
            @Size(max = 1000) String memo,
            @NotNull LocalDateTime startAt,
            @NotNull LocalDateTime endAt
    ) {
    }
}
