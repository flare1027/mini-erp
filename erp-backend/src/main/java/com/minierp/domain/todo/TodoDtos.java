package com.minierp.domain.todo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;

public final class TodoDtos {

    private TodoDtos() {
    }

    public record TodoItem(Long todoId, String title, LocalDate dueDate, String priority, String doneYn,
                           LocalDateTime doneAt, LocalDateTime createdAt) {
    }

    public record TodoRequest(
            @NotBlank @Size(max = 200) String title,
            LocalDate dueDate,
            @Pattern(regexp = "HIGH|NORMAL|LOW") String priority
    ) {
    }
}
