package com.minierp.domain.schedule;

import com.minierp.domain.schedule.ScheduleDtos.AttendeeRow;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleInsert;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRequest;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRow;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface ScheduleMapper {

    /** 회사 일정 + 내가 등록한 일정 + 내가 참여자인 일정 */
    List<ScheduleRow> findInRange(@Param("userId") String userId, @Param("from") LocalDateTime from,
                                  @Param("to") LocalDateTime to);

    ScheduleRow findById(@Param("scheduleId") long scheduleId);

    List<AttendeeRow> findAttendees(@Param("scheduleIds") List<Long> scheduleIds);

    /** 같은 사람의 일정 등록을 한 줄로 세운다(중복 등록 검사와 저장 사이에 끼어들지 못하게). */
    String lockOwner(@Param("userId") String userId);

    boolean existsSame(@Param("ownerId") String ownerId, @Param("req") ScheduleRequest req,
                       @Param("excludeId") Long excludeId);

    boolean existsProject(@Param("projectId") long projectId);

    int countActiveUsers(@Param("userIds") List<String> userIds);

    int insert(ScheduleInsert insert);

    int update(@Param("scheduleId") long scheduleId, @Param("req") ScheduleRequest req);

    int delete(@Param("scheduleId") long scheduleId);

    int insertAttendee(@Param("scheduleId") long scheduleId, @Param("userId") String userId);

    int deleteAttendees(@Param("scheduleId") long scheduleId);
}
