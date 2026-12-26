package com.minierp.domain.attendance;

import com.minierp.domain.attendance.AttendanceDtos.AttendanceItem;
import com.minierp.domain.attendance.AttendanceDtos.TeamStatus;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface AttendanceMapper {

    AttendanceItem findDay(@Param("userId") String userId, @Param("workDate") LocalDate workDate);

    int insertCheckIn(@Param("userId") String userId, @Param("workDate") LocalDate workDate);

    /** 퇴근 전 기록만 갱신한다. 0이면 출근 기록이 없거나 이미 퇴근한 것. */
    int updateCheckOut(@Param("userId") String userId, @Param("workDate") LocalDate workDate);

    List<AttendanceItem> findRange(@Param("userId") String userId, @Param("from") LocalDate from,
                                   @Param("to") LocalDate to);

    List<TeamStatus> findTeamStatus(@Param("workDate") LocalDate workDate);
}
