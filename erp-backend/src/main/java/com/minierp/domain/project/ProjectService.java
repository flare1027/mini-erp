package com.minierp.domain.project;

import com.minierp.common.api.PageQuery;
import com.minierp.common.api.PageResponse;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.project.ProjectDtos.ProjectItem;
import com.minierp.domain.project.ProjectDtos.ProjectRequest;
import com.minierp.domain.project.ProjectDtos.ProjectSearchCondition;
import com.minierp.domain.project.ProjectDtos.TaskItem;
import com.minierp.domain.project.ProjectDtos.TaskRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProjectService {

    private final ProjectMapper projectMapper;

    public ProjectService(ProjectMapper projectMapper) {
        this.projectMapper = projectMapper;
    }

    public PageResponse<ProjectItem> getProjects(ProjectSearchCondition cond) {
        PageQuery page = new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 10 : cond.size());
        return PageResponse.of(projectMapper.findProjects(cond.keyword(), cond.status(), page.offset(), page.size()),
                page, projectMapper.countProjects(cond.keyword(), cond.status()));
    }

    public ProjectItem getProject(long projectId) {
        return findProjectOrThrow(projectId);
    }

    public List<TaskItem> getTasks(long projectId) {
        findProjectOrThrow(projectId);
        return projectMapper.findTasks(projectId);
    }

    /** 프로젝트 생성은 관리자만 한다(SecurityConfig에서 막지 않고 여기서 메시지와 함께 막는다). */
    @Transactional
    public void create(LoginUser user, ProjectRequest req) {
        if (!user.isAdmin()) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "프로젝트는 관리자만 만들 수 있습니다.");
        }
        validate(req);
        projectMapper.insertProject(req);
    }

    @Transactional
    public void update(LoginUser user, long projectId, ProjectRequest req) {
        checkManager(user, findProjectOrThrow(projectId));
        validate(req);
        projectMapper.updateProject(projectId, req);
    }

    @Transactional
    public void addTask(LoginUser user, long projectId, TaskRequest req) {
        checkManager(user, findProjectOrThrow(projectId));
        if (req.assigneeId() != null && !req.assigneeId().isBlank() && !projectMapper.existsActiveUser(req.assigneeId())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "담당자가 올바르지 않습니다.");
        }
        TaskRequest normalized = new TaskRequest(req.title(),
                req.assigneeId() == null || req.assigneeId().isBlank() ? null : req.assigneeId(), req.dueDate());
        projectMapper.insertTask(projectId, normalized);
    }

    /** 담당자 본인, 프로젝트 매니저, 관리자만 상태를 바꿀 수 있다. */
    @Transactional
    public void changeTaskStatus(LoginUser user, long taskId, String status) {
        TaskItem task = findTaskOrThrow(taskId);
        ProjectItem project = findProjectOrThrow(task.projectId());
        boolean assignee = user.userId().equals(task.assigneeId());
        if (!assignee && !user.isAdmin() && !project.managerId().equals(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "담당자나 프로젝트 매니저만 바꿀 수 있습니다.");
        }
        projectMapper.updateTaskStatus(taskId, status);
    }

    @Transactional
    public void deleteTask(LoginUser user, long taskId) {
        TaskItem task = findTaskOrThrow(taskId);
        checkManager(user, findProjectOrThrow(task.projectId()));
        projectMapper.deleteTask(taskId);
    }

    private void validate(ProjectRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "종료일이 시작일보다 빠릅니다.");
        }
        if (!projectMapper.existsActiveUser(req.managerId())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "매니저가 올바르지 않습니다.");
        }
    }

    private static void checkManager(LoginUser user, ProjectItem project) {
        if (!user.isAdmin() && !project.managerId().equals(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "프로젝트 매니저만 수정할 수 있습니다.");
        }
    }

    private ProjectItem findProjectOrThrow(long projectId) {
        ProjectItem project = projectMapper.findProject(projectId);
        if (project == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "프로젝트를 찾을 수 없습니다.");
        }
        return project;
    }

    private TaskItem findTaskOrThrow(long taskId) {
        TaskItem task = projectMapper.findTask(taskId);
        if (task == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "업무를 찾을 수 없습니다.");
        }
        return task;
    }
}
