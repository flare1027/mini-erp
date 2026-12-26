package com.minierp.domain.todo;

import com.minierp.domain.todo.TodoDtos.TodoItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

/** 모든 변경 쿼리에 USER_ID 조건을 넣어 본인 할 일만 건드릴 수 있게 한다. */
@Mapper
public interface TodoMapper {

    List<TodoItem> findByUser(@Param("userId") String userId, @Param("filter") String filter);

    int insert(@Param("userId") String userId, @Param("title") String title, @Param("dueDate") LocalDate dueDate,
               @Param("priority") String priority);

    int update(@Param("todoId") long todoId, @Param("userId") String userId, @Param("title") String title,
               @Param("dueDate") LocalDate dueDate, @Param("priority") String priority);

    int toggle(@Param("todoId") long todoId, @Param("userId") String userId);

    int delete(@Param("todoId") long todoId, @Param("userId") String userId);

    long countOpen(@Param("userId") String userId);
}
