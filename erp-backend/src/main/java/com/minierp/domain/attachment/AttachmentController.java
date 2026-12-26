package com.minierp.domain.attachment;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.attachment.AttachmentDtos.AttachmentFile;
import com.minierp.domain.attachment.AttachmentDtos.AttachmentItem;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/attachments")
public class AttachmentController {

    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<AttachmentItem> upload(@RequestPart("file") MultipartFile file) {
        return ApiResponse.ok(attachmentService.upload(CurrentUser.get(), file));
    }

    @GetMapping
    public ApiResponse<List<AttachmentItem>> list(@RequestParam String refType, @RequestParam long refId) {
        return ApiResponse.ok(attachmentService.list(CurrentUser.get(), refType, refId));
    }

    @GetMapping("/{attachmentId}/download")
    public ResponseEntity<Resource> download(@PathVariable long attachmentId) {
        AttachmentFile f = attachmentService.file(CurrentUser.get(), attachmentId);
        // 한글 파일명이 깨지지 않게 RFC 5987(filename*=UTF-8'') 형식으로 내려준다.
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(f.originalName(), StandardCharsets.UTF_8).build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(f.fileSize())
                .body(attachmentService.resource(f));
    }
}
