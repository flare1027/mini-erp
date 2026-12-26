package com.minierp.domain.approval;

import com.minierp.domain.approval.LeaveDtos.LeaveItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Mapper
public interface LeaveMapper {

    int insertLeave(LeaveDtos.LeaveInsert insert);

    /** 같은 사람의 휴가 신청을 한 줄로 세운다(겹침·잔여 연차 검사와 저장 사이에 다른 신청이 끼어들지 못하게). */
    String lockUser(@Param("userId") String userId);

    boolean existsOverlap(@Param("userId") String userId, @Param("startDate") LocalDate startDate,
                          @Param("endDate") LocalDate endDate);

    List<LeaveItem> findLeaves(@Param("userId") String userId, @Param("status") String status,
                               @Param("offset") long offset, @Param("size") int size);

    long countLeaves(@Param("userId") String userId, @Param("status") String status);

    LeaveItem findLeave(@Param("requestId") long requestId);

    /** 상태가 REQUESTED일 때만 바꾼다. 0이면 이미 다른 사람이 처리한 것. */
    int changeStatus(@Param("requestId") long requestId, @Param("status") String status,
                     @Param("approverId") String approverId, @Param("rejectReason") String rejectReason);

    int cancel(@Param("requestId") long requestId, @Param("userId") String userId);

    BigDecimal sumDays(@Param("userId") String userId, @Param("year") int year, @Param("status") String status);
}
