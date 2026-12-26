package com.minierp.domain.project;

import com.minierp.common.api.ApiResponse;
import com.minierp.common.api.PageResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.project.ProjectDtos.ProjectItem;
import com.minierp.domain.project.ProjectDtos.ProjectRequest;
import com.minierp.domain.project.ProjectDtos.ProjectSearchCondition;
import com.minierp.domain.project.ProjectDtos.TaskItem;
import com.minierp.domain.project.ProjectDtos.TaskRequest;
import com.minierp.domain.project.ProjectDtos.TaskStatusRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping("/api/projects")
    public ApiResponse<PageResponse<ProjectItem>> list(ProjectSearchCondition cond) {
        return ApiResponse.ok(projectService.getProjects(cond));
    }

    @GetMapping("/api/projects/{projectId}")
    public ApiResponse<ProjectItem> detail(@PathVariable long projectId) {
        return ApiResponse.ok(projectService.getProject(projectId));
    }

    @PostMapping("/api/projects")
    public ApiResponse<Void> create(@Valid @RequestBody ProjectRequest req) {
        projectService.create(CurrentUser.get(), req);
        return ApiResponse.ok();
    }

    @PutMapping("/api/projects/{projectId}")
    public ApiResponse<Void> update(@PathVariable long projectId, @Valid @RequestBody ProjectRequest req) {
        projectService.update(CurrentUser.get(), projectId, req);
        return ApiResponse.ok();
    }

    @GetMapping("/api/projects/{projectId}/tasks")
    public ApiResponse<List<TaskItem>> tasks(@PathVariable long projectId) {
        return ApiResponse.ok(projectService.getTasks(projectId));
    }

    @PostMapping("/api/projects/{projectId}/tasks")
    public ApiResponse<Void> addTask(@PathVariable long projectId, @Valid @RequestBody TaskRequest req) {
        projectService.addTask(CurrentUser.get(), projectId, req);
        return ApiResponse.ok();
    }

    @PatchMapping("/api/tasks/{taskId}/status")
    public ApiResponse<Void> changeStatus(@PathVariable long taskId, @Valid @RequestBody TaskStatusRequest req) {
        projectService.changeTaskStatus(CurrentUser.get(), taskId, req.status());
        return ApiResponse.ok();
    }

    @DeleteMapping("/api/tasks/{taskId}")
    public ApiResponse<Void> deleteTask(@PathVariable long taskId) {
        projectService.deleteTask(CurrentUser.get(), taskId);
        return ApiResponse.ok();
    }
}
