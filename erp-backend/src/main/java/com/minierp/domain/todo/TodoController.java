package com.minierp.domain.todo;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.todo.TodoDtos.TodoItem;
import com.minierp.domain.todo.TodoDtos.TodoRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/todos")
public class TodoController {

    private final TodoService todoService;

    public TodoController(TodoService todoService) {
        this.todoService = todoService;
    }

    @GetMapping
    public ApiResponse<List<TodoItem>> list(@RequestParam(required = false) String filter) {
        return ApiResponse.ok(todoService.list(CurrentUser.get().userId(), filter));
    }

    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody TodoRequest req) {
        todoService.create(CurrentUser.get().userId(), req);
        return ApiResponse.ok();
    }

    @PutMapping("/{todoId}")
    public ApiResponse<Void> update(@PathVariable long todoId, @Valid @RequestBody TodoRequest req) {
        todoService.update(CurrentUser.get().userId(), todoId, req);
        return ApiResponse.ok();
    }

    @PatchMapping("/{todoId}/toggle")
    public ApiResponse<Void> toggle(@PathVariable long todoId) {
        todoService.toggle(CurrentUser.get().userId(), todoId);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{todoId}")
    public ApiResponse<Void> delete(@PathVariable long todoId) {
        todoService.delete(CurrentUser.get().userId(), todoId);
        return ApiResponse.ok();
    }
}
