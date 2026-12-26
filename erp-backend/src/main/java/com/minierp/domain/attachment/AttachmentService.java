package com.minierp.domain.attachment;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.attachment.AttachmentDtos.AttachmentFile;
import com.minierp.domain.attachment.AttachmentDtos.AttachmentInsert;
import com.minierp.domain.attachment.AttachmentDtos.AttachmentItem;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.PathResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class AttachmentService {

    public static final String LEAVE = "LEAVE";
    public static final String EXPENSE = "EXPENSE";
    public static final String MAIL = "MAIL";
    public static final int MAX_FILES = 5;

    /** 실행 파일 등을 막기 위해 확장자를 허용 목록으로 제한한다. */
    static final Set<String> ALLOWED_EXT = Set.of(
            "pdf", "jpg", "jpeg", "png", "gif", "webp", "hwp", "hwpx", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
            "txt", "zip");

    private final AttachmentMapper attachmentMapper;
    private final Path uploadDir;

    public AttachmentService(AttachmentMapper attachmentMapper, @Value("${app.upload-dir}") String uploadDir) {
        this.attachmentMapper = attachmentMapper;
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    @Transactional
    public AttachmentItem upload(LoginUser user, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "빈 파일은 올릴 수 없습니다.");
        }
        String original = cleanName(file.getOriginalFilename());
        String ext = extension(original);
        if (!ALLOWED_EXT.contains(ext)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "올릴 수 없는 파일 형식입니다: ." + ext);
        }
        // 디스크에는 UUID 이름으로만 저장한다. 사용자가 준 이름은 경로에 쓰지 않아 경로 조작을 막는다.
        String stored = UUID.randomUUID() + "." + ext;
        try (InputStream in = file.getInputStream()) {
            Files.createDirectories(uploadDir);
            Files.copy(in, uploadDir.resolve(stored), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR, "파일을 저장하지 못했습니다.");
        }
        AttachmentInsert insert = new AttachmentInsert(original, stored, file.getContentType(), file.getSize(),
                user.userId());
        attachmentMapper.insert(insert);
        return new AttachmentItem(insert.getAttachmentId(), original, file.getContentType(), file.getSize(), null);
    }

    /** 결재 문서 저장과 같은 트랜잭션에서 호출한다. */
    @Transactional
    public void link(LoginUser user, String refType, Long refId, List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }
        List<Long> distinct = ids.stream().distinct().toList();
        if (distinct.size() > MAX_FILES) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "첨부파일은 " + MAX_FILES + "개까지 올릴 수 있습니다.");
        }
        if (attachmentMapper.link(refType, refId, user.userId(), distinct) != distinct.size()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "첨부파일이 올바르지 않습니다. 다시 올려 주세요.");
        }
    }

    public List<AttachmentItem> list(LoginUser user, String refType, long refId) {
        checkReadable(user, refType, refId);
        return attachmentMapper.findByRef(refType, refId);
    }

    public AttachmentFile file(LoginUser user, long attachmentId) {
        AttachmentFile f = attachmentMapper.findFile(attachmentId);
        if (f == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "첨부파일을 찾을 수 없습니다.");
        }
        if (!f.uploaderId().equals(user.userId())) {
            if (f.refType() == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND, "첨부파일을 찾을 수 없습니다.");
            }
            checkReadable(user, f.refType(), f.refId());
        }
        return f;
    }

    public Resource resource(AttachmentFile f) {
        Path path = uploadDir.resolve(f.storedName()).normalize();
        if (!path.startsWith(uploadDir) || !Files.exists(path)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "파일이 서버에 없습니다.");
        }
        return new PathResource(path);
    }

    /**
     * 문서를 볼 수 있는 사람만 첨부도 볼 수 있다.
     * 결재 문서는 작성자·관리자, 메일은 보낸 사람·받는 사람만(사생활 보호를 위해 관리자도 예외 없음).
     */
    private void checkReadable(LoginUser user, String refType, long refId) {
        if (MAIL.equals(refType)) {
            if (!attachmentMapper.canReadMail(refId, user.userId())) {
                throw new BusinessException(ErrorCode.FORBIDDEN, "첨부파일을 볼 권한이 없습니다.");
            }
            return;
        }
        if (!LEAVE.equals(refType) && !EXPENSE.equals(refType)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "잘못된 문서 종류입니다.");
        }
        String owner = attachmentMapper.findRefOwner(refType, refId);
        if (owner == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "문서를 찾을 수 없습니다.");
        }
        if (!owner.equals(user.userId()) && !user.isAdmin()) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "첨부파일을 볼 권한이 없습니다.");
        }
    }

    static String cleanName(String name) {
        if (name == null || name.isBlank()) {
            return "file";
        }
        String base = name.replace('\\', '/');
        base = base.substring(base.lastIndexOf('/') + 1).trim();
        return base.length() > 200 ? base.substring(base.length() - 200) : base;
    }

    static String extension(String name) {
        int dot = name.lastIndexOf('.');
        return dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
    }
}
