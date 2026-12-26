package com.minierp.domain.todo;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.domain.todo.TodoDtos.TodoItem;
import com.minierp.domain.todo.TodoDtos.TodoRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class TodoService {

    private static final Set<String> FILTERS = Set.of("ALL", "OPEN", "DONE");

    private final TodoMapper todoMapper;

    public TodoService(TodoMapper todoMapper) {
        this.todoMapper = todoMapper;
    }

    public List<TodoItem> list(String userId, String filter) {
        return todoMapper.findByUser(userId, filter != null && FILTERS.contains(filter) ? filter : "ALL");
    }

    @Transactional
    public void create(String userId, TodoRequest req) {
        todoMapper.insert(userId, req.title(), req.dueDate(), priority(req));
    }

    @Transactional
    public void update(String userId, long todoId, TodoRequest req) {
        requireOne(todoMapper.update(todoId, userId, req.title(), req.dueDate(), priority(req)));
    }

    @Transactional
    public void toggle(String userId, long todoId) {
        requireOne(todoMapper.toggle(todoId, userId));
    }

    @Transactional
    public void delete(String userId, long todoId) {
        requireOne(todoMapper.delete(todoId, userId));
    }

    public long countOpen(String userId) {
        return todoMapper.countOpen(userId);
    }

    private static String priority(TodoRequest req) {
        return req.priority() == null ? "NORMAL" : req.priority();
    }

    /** 0건이면 없는 할 일이거나 다른 사람 것이다. 존재 여부를 노출하지 않게 둘 다 NOT_FOUND로 본다. */
    private static void requireOne(int updated) {
        if (updated == 0) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "할 일을 찾을 수 없습니다.");
        }
    }
}
