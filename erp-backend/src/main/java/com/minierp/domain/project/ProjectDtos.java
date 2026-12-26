package com.minierp.domain.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class ProjectDtos {

    private ProjectDtos() {
    }

    public record ProjectItem(Long projectId, String projectName, String description, LocalDate startDate,
                              LocalDate endDate, String status, String statusName, String managerId,
                              String managerName, Integer taskCount, Integer doneCount) {
    }

    public record ProjectRequest(
            @NotBlank @Size(max = 100) String projectName,
            @Size(max = 1000) String description,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @NotBlank @Pattern(regexp = "PLANNED|IN_PROGRESS|DONE|HOLD") String status,
            @NotBlank String managerId
    ) {
    }

    public record ProjectSearchCondition(String keyword, String status, Integer page, Integer size) {
    }

    public record TaskItem(Long taskId, Long projectId, String title, String assigneeId, String assigneeName,
                           String status, LocalDate dueDate) {
    }

    public record TaskRequest(
            @NotBlank @Size(max = 200) String title,
            String assigneeId,
            LocalDate dueDate
    ) {
    }

    public record TaskStatusRequest(@NotBlank @Pattern(regexp = "TODO|DOING|DONE") String status) {
    }
}
