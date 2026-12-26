package com.minierp.domain.room;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.config.security.LoginUser;
import com.minierp.domain.room.RoomDtos.ReservationCreate;
import com.minierp.domain.room.RoomDtos.ReservationItem;
import com.minierp.domain.room.RoomDtos.RoomItem;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class RoomService {

    static final LocalTime OPEN = LocalTime.of(8, 0);
    static final LocalTime CLOSE = LocalTime.of(21, 0);
    static final int SLOT_MINUTES = 30;
    static final Duration MAX_DURATION = Duration.ofHours(4);

    private final RoomMapper roomMapper;
    private final Clock clock;

    public RoomService(RoomMapper roomMapper, Clock clock) {
        this.roomMapper = roomMapper;
        this.clock = clock;
    }

    public List<RoomItem> rooms() {
        return roomMapper.findRooms();
    }

    public List<ReservationItem> byDate(LocalDate date) {
        return roomMapper.findByDate(date);
    }

    public List<ReservationItem> myUpcoming(LoginUser user) {
        return roomMapper.findUpcomingByUser(user.userId(), LocalDateTime.now(clock));
    }

    @Transactional
    public void reserve(LoginUser user, ReservationCreate req) {
        validateTime(req.startAt(), req.endAt());
        if (roomMapper.lockRoom(req.roomId()) == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "회의실을 찾을 수 없습니다.");
        }
        // 회의실 행을 잠근 뒤 겹침을 확인하므로, 같은 시간대를 동시에 예약해도 한 건만 성공한다.
        if (roomMapper.existsOverlap(req.roomId(), req.startAt(), req.endAt())) {
            throw new BusinessException(ErrorCode.DUPLICATED, "이미 예약된 시간입니다.");
        }
        roomMapper.insertReservation(req.roomId(), user.userId(), req.title(), req.startAt(), req.endAt());
    }

    @Transactional
    public void cancel(LoginUser user, long reservationId) {
        ReservationItem r = roomMapper.findReservation(reservationId);
        if (r == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "예약을 찾을 수 없습니다.");
        }
        if (!r.userId().equals(user.userId()) && !user.isAdmin()) {
            throw new BusinessException(ErrorCode.FORBIDDEN, "본인 예약만 취소할 수 있습니다.");
        }
        if (r.endAt().isBefore(LocalDateTime.now(clock))) {
            throw new BusinessException(ErrorCode.INVALID_STATE, "이미 끝난 예약은 취소할 수 없습니다.");
        }
        roomMapper.cancel(reservationId);
    }

    void validateTime(LocalDateTime start, LocalDateTime end) {
        if (!end.isAfter(start)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "종료 시간이 시작 시간보다 늦어야 합니다.");
        }
        if (!start.toLocalDate().equals(end.toLocalDate())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "하루 안에서만 예약할 수 있습니다.");
        }
        if (start.toLocalTime().isBefore(OPEN) || end.toLocalTime().isAfter(CLOSE)) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "예약 가능 시간은 08:00 ~ 21:00입니다.");
        }
        if (start.getMinute() % SLOT_MINUTES != 0 || end.getMinute() % SLOT_MINUTES != 0
                || start.getSecond() != 0 || end.getSecond() != 0) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "30분 단위로 예약해 주세요.");
        }
        if (Duration.between(start, end).compareTo(MAX_DURATION) > 0) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "한 번에 최대 4시간까지 예약할 수 있습니다.");
        }
        if (start.isBefore(LocalDateTime.now(clock))) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "지난 시간은 예약할 수 없습니다.");
        }
    }
}
