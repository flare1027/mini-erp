package com.minierp.domain.attachment;

import com.minierp.domain.attachment.AttachmentDtos.AttachmentFile;
import com.minierp.domain.attachment.AttachmentDtos.AttachmentInsert;
import com.minierp.domain.attachment.AttachmentDtos.AttachmentItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AttachmentMapper {

    int insert(AttachmentInsert insert);

    /** 본인이 올렸고 아직 어디에도 연결되지 않은 파일만 연결한다. */
    int link(@Param("refType") String refType, @Param("refId") Long refId, @Param("uploaderId") String uploaderId,
             @Param("ids") List<Long> ids);

    List<AttachmentItem> findByRef(@Param("refType") String refType, @Param("refId") long refId);

    AttachmentFile findFile(@Param("attachmentId") long attachmentId);

    /** 첨부가 달린 문서의 작성자(LEAVE/EXPENSE). 문서가 없으면 null. */
    String findRefOwner(@Param("refType") String refType, @Param("refId") long refId);
}
