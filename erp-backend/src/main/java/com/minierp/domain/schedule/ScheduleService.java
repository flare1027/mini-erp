package com.minierp.domain.schedule;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.notification.NotificationService;
import com.minierp.domain.schedule.ScheduleDtos.Attendee;
import com.minierp.domain.schedule.ScheduleDtos.AttendeeRow;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleInsert;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleItem;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRequest;
import com.minierp.domain.schedule.ScheduleDtos.ScheduleRow;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ScheduleService {

    private static final String COMPANY = "COMPANY";
    private static final DateTimeFormatter WHEN = DateTimeFormatter.ofPattern("M/d HH:mm");

    private final ScheduleMapper scheduleMapper;
    private final NotificationService notificationService;

    public ScheduleService(ScheduleMapper scheduleMapper, NotificationService notificationService) {
        this.scheduleMapper = scheduleMapper;
        this.notificationService = notificationService;
    }

    public List<ScheduleItem> getMonth(LoginUser user, YearMonth month) {
        return withAttendees(scheduleMapper.findInRange(user.userId(), month.atDay(1).atStartOfDay(),
                month.plusMonths(1).atDay(1).atStartOfDay()));
    }

    public List<ScheduleItem> getDay(LoginUser user, LocalDate day) {
        return withAttendees(scheduleMapper.findInRange(user.userId(), day.atStartOfDay(),
                day.plusDays(1).atStartOfDay()));
    }

    @Transactional
    public void create(LoginUser user, ScheduleRequest req) {
        List<String> attendees = validate(user, req);
        scheduleMapper.lockOwner(user.userId());
        checkDuplicate(user.userId(), req, null);
        ScheduleInsert insert = new ScheduleInsert(user.userId(), req);
        scheduleMapper.insert(insert);
        long scheduleId = insert.getScheduleId();
        for (String userId : attendees) {
            scheduleMapper.insertAttendee(scheduleId, userId);
        }
        notifyAttendees(user, req, attendees);
    }

    @Transactional
    public void update(LoginUser user, long scheduleId, ScheduleRequest req) {
        ScheduleRow row = findOrThrow(scheduleId);
        checkOwner(user, row);
        List<String> attendees = validate(user, req);
        scheduleMapper.lockOwner(row.ownerId());
        checkDuplicate(row.ownerId(), req, scheduleId);
        Set<String> before = scheduleMapper.findAttendees(List.of(scheduleId)).stream()
                .map(AttendeeRow::userId).collect(Collectors.toSet());
        scheduleMapper.update(scheduleId, req);
        scheduleMapper.deleteAttendees(scheduleId);
        for (String userId : attendees) {
            scheduleMapper.insertAttendee(scheduleId, userId);
        }
        // 이미 알고 있던 참여자에게 다시 알리지 않는다. 새로 추가된 사람만.
        notifyAttendees(user, req, attendees.stream().filter(id -> !before.contains(id)).toList());
    }

    @Transactional
    public void delete(LoginUser user, long scheduleId) {
        checkOwner(user, findOrThrow(scheduleId));
        scheduleMapper.delete(scheduleId);
    }

    private List<ScheduleItem> withAttendees(List<ScheduleRow> rows) {
        if (rows.isEmpty()) {
            return List.of();
        }
        Map<Long, List<Attendee>> byId = scheduleMapper.findAttendees(rows.stream().map(ScheduleRow::scheduleId).toList())
                .stream()
                .collect(Collectors.groupingBy(AttendeeRow::scheduleId,
                        Collectors.mapping(a -> new Attendee(a.userId(), a.userName()), Collectors.toList())));
        List<ScheduleItem> items = new ArrayList<>(rows.size());
        for (ScheduleRow row : rows) {
            items.add(row.with(byId.getOrDefault(row.scheduleId(), List.of())));
        }
        return items;
    }

    private ScheduleRow findOrThrow(long scheduleId) {
        ScheduleRow row = scheduleMapper.findById(scheduleId);
        if (row == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "일정을 찾을 수 없습니다.");
        }
        return row;
    }

    /** 입력 검증 후 정리된 참여자 목록(중복·본인 제외)을 돌려준다. */
    private List<String> validate(LoginUser user, ScheduleRequest req) {
        LocalDateTime start = req.startAt();
        if (req.endAt().isBefore(start)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "종료 시각이 시작 시각보다 빠릅니다.");
        }
        if (COMPANY.equals(req.scope()) && !user.isAdmin()) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "회사 일정은 관리자만 등록할 수 있습니다.");
        }
        if (req.projectId() != null && !scheduleMapper.existsProject(req.projectId())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "존재하지 않는 프로젝트입니다.");
        }
        Set<String> ids = new LinkedHashSet<>(req.attendeeIdsOrEmpty());
        ids.remove(user.userId());
        List<String> attendees = List.copyOf(ids);
        if (!attendees.isEmpty() && scheduleMapper.countActiveUsers(attendees) != attendees.size()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "참여자 중 재직 중이 아닌 사용자가 있습니다.");
        }
        return attendees;
    }

    private void checkDuplicate(String ownerId, ScheduleRequest req, Long excludeId) {
        if (scheduleMapper.existsSame(ownerId, req, excludeId)) {
            throw new BusinessException(ErrorCode.DUPLICATED, "같은 시간에 같은 제목의 일정이 이미 있습니다.");
        }
    }

    private void notifyAttendees(LoginUser user, ScheduleRequest req, List<String> attendees) {
        String month = YearMonth.from(req.startAt()).toString();
        String message = "%s님이 일정에 추가했습니다: %s (%s)".formatted(user.userName(), req.title(), req.startAt().format(WHEN));
        for (String userId : attendees) {
            notificationService.notify(userId, NotificationService.SCHEDULE, truncate(message), "/schedules?month=" + month);
        }
    }

    private static String truncate(String message) {
        return message.length() <= 300 ? message : message.substring(0, 299) + "…";
    }

    private static void checkOwner(LoginUser user, ScheduleRow row) {
        boolean companyByAdmin = COMPANY.equals(row.scope()) && user.isAdmin();
        if (!companyByAdmin && !row.ownerId().equals(user.userId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "등록한 사람만 수정·삭제할 수 있습니다.");
        }
    }
}
