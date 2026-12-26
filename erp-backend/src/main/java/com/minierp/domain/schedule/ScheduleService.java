package com.minierp.domain.schedule;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleItem;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ScheduleService {

    private static final String COMPANY = "COMPANY";

    private final ScheduleMapper scheduleMapper;

    public ScheduleService(ScheduleMapper scheduleMapper) {
        this.scheduleMapper = scheduleMapper;
    }

    public List<ScheduleItem> getMonth(LoginUser user, YearMonth month) {
        return scheduleMapper.findInRange(user.userId(), month.atDay(1).atStartOfDay(),
                month.plusMonths(1).atDay(1).atStartOfDay());
    }

    public List<ScheduleItem> getDay(LoginUser user, LocalDate day) {
        return scheduleMapper.findInRange(user.userId(), day.atStartOfDay(), day.plusDays(1).atStartOfDay());
    }

    @Transactional
    public void create(LoginUser user, ScheduleRequest req) {
        validate(user, req);
        scheduleMapper.insert(user.userId(), req);
    }

    @Transactional
    public void update(LoginUser user, long scheduleId, ScheduleRequest req) {
        checkOwner(user, findOrThrow(scheduleId));
        validate(user, req);
        scheduleMapper.update(scheduleId, req);
    }

    @Transactional
    public void delete(LoginUser user, long scheduleId) {
        checkOwner(user, findOrThrow(scheduleId));
        scheduleMapper.delete(scheduleId);
    }

    private ScheduleItem findOrThrow(long scheduleId) {
        ScheduleItem item = scheduleMapper.findById(scheduleId);
        if (item == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "일정을 찾을 수 없습니다.");
        }
        return item;
    }

    private static void validate(LoginUser user, ScheduleRequest req) {
        LocalDateTime start = req.startAt();
        if (req.endAt().isBefore(start)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "종료 시각이 시작 시각보다 빠릅니다.");
        }
        if (COMPANY.equals(req.scope()) && !user.isAdmin()) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "회사 일정은 관리자만 등록할 수 있습니다.");
        }
    }

    private static void checkOwner(LoginUser user, ScheduleItem item) {
        boolean companyByAdmin = COMPANY.equals(item.scope()) && user.isAdmin();
        if (!companyByAdmin && !item.ownerId().equals(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "등록한 사람만 수정·삭제할 수 있습니다.");
        }
    }
}
