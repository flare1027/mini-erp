package com.minierp.domain.project;

import com.minierp.domain.project.ProjectDtos.ProjectItem;
import com.minierp.domain.project.ProjectDtos.ProjectRequest;
import com.minierp.domain.project.ProjectDtos.TaskItem;
import com.minierp.domain.project.ProjectDtos.TaskRequest;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ProjectMapper {

    List<ProjectItem> findProjects(@Param("keyword") String keyword, @Param("status") String status,
                                   @Param("offset") long offset, @Param("size") int size);

    long countProjects(@Param("keyword") String keyword, @Param("status") String status);

    ProjectItem findProject(@Param("projectId") long projectId);

    int insertProject(@Param("req") ProjectRequest req);

    int updateProject(@Param("projectId") long projectId, @Param("req") ProjectRequest req);

    List<TaskItem> findTasks(@Param("projectId") long projectId);

    TaskItem findTask(@Param("taskId") long taskId);

    int insertTask(@Param("projectId") long projectId, @Param("req") TaskRequest req);

    int updateTaskStatus(@Param("taskId") long taskId, @Param("status") String status);

    int deleteTask(@Param("taskId") long taskId);

    boolean existsActiveUser(@Param("userId") String userId);
}
