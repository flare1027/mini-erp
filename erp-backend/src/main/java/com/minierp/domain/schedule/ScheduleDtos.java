package com.minierp.domain.schedule;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class ScheduleDtos {

    private ScheduleDtos() {
    }

    public record ScheduleItem(Long scheduleId, String scope, String title, String memo,
                               LocalDateTime startAt, LocalDateTime endAt, String ownerId, String ownerName,
                               Long projectId, String projectName, List<Attendee> attendees) {
    }

    public record Attendee(String userId, String userName) {
    }

    /** SQL 결과 한 줄. 참여자는 별도 쿼리로 채워 ScheduleItem으로 바꾼다. */
    public record ScheduleRow(Long scheduleId, String scope, String title, String memo,
                              LocalDateTime startAt, LocalDateTime endAt, String ownerId, String ownerName,
                              Long projectId, String projectName) {

        ScheduleItem with(List<Attendee> attendees) {
            return new ScheduleItem(scheduleId, scope, title, memo, startAt, endAt, ownerId, ownerName,
                    projectId, projectName, attendees);
        }
    }

    public record AttendeeRow(Long scheduleId, String userId, String userName) {
    }

    public record ScheduleRequest(
            @NotBlank @Pattern(regexp = "PERSONAL|COMPANY") String scope,
            @NotBlank @Size(max = 200) String title,
            @Size(max = 1000) String memo,
            @NotNull LocalDateTime startAt,
            @NotNull LocalDateTime endAt,
            Long projectId,
            @Size(max = 30) List<@NotBlank String> attendeeIds
    ) {

        public List<String> attendeeIdsOrEmpty() {
            return attendeeIds == null ? List.of() : attendeeIds;
        }
    }

    /** INSERT 후 생성된 SCHEDULE_ID를 돌려받는다. */
    public static class ScheduleInsert {
        private Long scheduleId;
        private final String ownerId;
        private final ScheduleRequest req;

        public ScheduleInsert(String ownerId, ScheduleRequest req) {
            this.ownerId = ownerId;
            this.req = req;
        }

        public Long getScheduleId() {
            return scheduleId;
        }

        public void setScheduleId(Long scheduleId) {
            this.scheduleId = scheduleId;
        }

        public String getOwnerId() {
            return ownerId;
        }

        public ScheduleRequest getReq() {
            return req;
        }
    }
}
