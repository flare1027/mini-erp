package com.minierp.domain.stats;

import com.minierp.domain.stats.StatsDtos.LabelCount;
import com.minierp.domain.stats.StatsDtos.AttendanceStat;
import com.minierp.domain.stats.StatsDtos.MonthlyLeave;
import com.minierp.domain.stats.StatsDtos.YearlyHrRow;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface StatsMapper {

    List<LabelCount> employeesByDept();

    List<LabelCount> employeesByPosition();

    List<MonthlyLeave> leaveByMonth(@Param("from") LocalDate from, @Param("to") LocalDate to);

    List<LabelCount> leaveByStatus(@Param("from") LocalDate from, @Param("to") LocalDate to);

    List<YearlyHrRow> hrByYear(@Param("startYear") int startYear, @Param("endYear") int endYear);

    AttendanceStat attendanceSummary(@Param("from") LocalDate from, @Param("to") LocalDate to);

    List<LabelCount> projectsByStatus();

    List<LabelCount> tasksByStatus();

    List<LabelCount> postsByBoard();
}
