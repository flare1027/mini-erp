package com.minierp.domain.room;

import com.minierp.domain.room.RoomDtos.ReservationItem;
import com.minierp.domain.room.RoomDtos.RoomItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface RoomMapper {

    List<RoomItem> findRooms();

    /** 같은 회의실 예약을 한 줄로 세우기 위해 회의실 행을 잠근다(SELECT ... FOR UPDATE). */
    String lockRoom(@Param("roomId") String roomId);

    boolean existsOverlap(@Param("roomId") String roomId, @Param("startAt") LocalDateTime startAt,
                          @Param("endAt") LocalDateTime endAt);

    int insertReservation(@Param("roomId") String roomId, @Param("userId") String userId,
                          @Param("title") String title, @Param("startAt") LocalDateTime startAt,
                          @Param("endAt") LocalDateTime endAt);

    List<ReservationItem> findByDate(@Param("date") LocalDate date);

    List<ReservationItem> findUpcomingByUser(@Param("userId") String userId, @Param("from") LocalDateTime from);

    ReservationItem findReservation(@Param("reservationId") long reservationId);

    int cancel(@Param("reservationId") long reservationId);
}
