package com.minierp.domain.stats;

import com.minierp.domain.stats.StatsDtos.LabelCount;
import com.minierp.domain.stats.StatsDtos.MonthlyLeave;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface StatsMapper {

    List<LabelCount> employeesByDept();

    List<LabelCount> employeesByPosition();

    List<MonthlyLeave> leaveByMonth(@Param("year") int year);

    List<LabelCount> leaveByStatus(@Param("year") int year);

    List<LabelCount> projectsByStatus();

    List<LabelCount> tasksByStatus();

    List<LabelCount> postsByBoard();
}
