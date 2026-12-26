package com.minierp.domain.schedule;

import com.minierp.domain.schedule.ScheduleDtos.ScheduleItem;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRequest;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface ScheduleMapper {

    List<ScheduleItem> findInRange(@Param("userId") String userId, @Param("from") LocalDateTime from,
                                   @Param("to") LocalDateTime to);

    ScheduleItem findById(@Param("scheduleId") long scheduleId);

    int insert(@Param("ownerId") String ownerId, @Param("req") ScheduleRequest req);

    int update(@Param("scheduleId") long scheduleId, @Param("req") ScheduleRequest req);

    int delete(@Param("scheduleId") long scheduleId);
}
