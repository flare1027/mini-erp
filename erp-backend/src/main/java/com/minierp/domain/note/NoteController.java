package com.minierp.domain.note;

import com.minierp.common.api.ApiResponse;
import com.minierp.common.api.PageResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.note.NoteDtos.NoteItem;
import com.minierp.domain.note.NoteDtos.NoteSearchCondition;
import com.minierp.domain.note.NoteDtos.NoteSend;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @PostMapping
    public ApiResponse<Void> send(@Valid @RequestBody NoteSend req) {
        noteService.send(CurrentUser.get(), req);
        return ApiResponse.ok();
    }

    @GetMapping("/inbox")
    public ApiResponse<PageResponse<NoteItem>> inbox(NoteSearchCondition cond) {
        return ApiResponse.ok(noteService.inbox(CurrentUser.get(), cond));
    }

    @GetMapping("/sent")
    public ApiResponse<PageResponse<NoteItem>> sent(NoteSearchCondition cond) {
        return ApiResponse.ok(noteService.sent(CurrentUser.get(), cond));
    }

    @GetMapping("/unread-count")
    public ApiResponse<Long> unreadCount() {
        return ApiResponse.ok(noteService.unreadCount(CurrentUser.get()));
    }

    @PostMapping("/{noteId}/read")
    public ApiResponse<Void> read(@PathVariable long noteId) {
        noteService.read(CurrentUser.get(), noteId);
        return ApiResponse.ok();
    }

    @DeleteMapping("/{noteId}")
    public ApiResponse<Void> delete(@PathVariable long noteId) {
        noteService.delete(CurrentUser.get(), noteId);
        return ApiResponse.ok();
    }
}
