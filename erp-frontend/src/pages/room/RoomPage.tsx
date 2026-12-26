import { useState } from 'react'
import { useMe } from '../../entities/auth/api'
import {
  useCancelReservation,
  useMyReservations,
  useReservations,
  useReserve,
  useRooms,
  type Reservation,
  type Room,
} from '../../entities/room/api'
import { addDays, timeSlots, todayString } from '../../shared/lib/calendar'
import { fmtTime } from '../../shared/lib/format'
import { DatePicker } from '../../shared/ui/DatePicker'
import { Modal } from '../../shared/ui/Modal'

const OPEN = 8 * 60
const CLOSE = 21 * 60
const SLOTS = timeSlots('08:00', '20:30', 30)
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const pct = (min: number) => ((min - OPEN) / (CLOSE - OPEN)) * 100

interface Draft {
  room: Room
  title: string
  start: string
  end: string
}

export function RoomPage() {
  const { data: me } = useMe()
  const [date, setDate] = useState(todayString)
  const [nowMin] = useState(() => new Date().getHours() * 60 + new Date().getMinutes())
  const { data: rooms = [] } = useRooms()
  const { data: reservations = [], isPending } = useReservations(date)
  const { data: mine = [] } = useMyReservations()
  const reserve = useReserve()
  const cancel = useCancelReservation()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [selected, setSelected] = useState<Reservation | null>(null)
  const isToday = date === todayString()
  const isPast = (slot: string) => date < todayString() || (isToday && toMin(slot) + 30 <= nowMin)

  function openDraft(room: Room, slot: string) {
    reserve.reset()
    const end = SLOTS[SLOTS.indexOf(slot) + 2] ?? '21:00'
    setDraft({ room, title: '', start: slot, end })
  }

  return (
    <section>
      <div className="page-header">
        <h1>회의실 예약</h1>
        <span className="month-picker">
          <button type="button" className="cal-nav" onClick={() => setDate(addDays(date, -1))} aria-label="전날">
            ‹
          </button>
          <DatePicker value={date} required onChange={setDate} />
          <button type="button" className="cal-nav" onClick={() => setDate(addDays(date, 1))} aria-label="다음날">
            ›
          </button>
        </span>
      </div>

      <div className="panel room-board">
        <div className="room-row room-head">
          <div className="room-name" />
          <div className="room-track">
            {SLOTS.filter((s) => s.endsWith(':00')).map((s) => (
              <span key={s} className="room-hour" style={{ left: `${pct(toMin(s))}%` }}>
                {s.slice(0, 2)}
              </span>
            ))}
          </div>
        </div>
        {rooms.map((room) => (
          <div key={room.roomId} className="room-row">
            <div className="room-name">
              <strong>{room.roomName}</strong>
              <span className="muted small">
                {room.location} · {room.capacity}인
              </span>
            </div>
            <div className="room-track">
              {SLOTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`room-slot ${s.endsWith(':00') ? 'hour' : ''}`}
                  disabled={isPast(s)}
                  title={`${s} 예약`}
                  onClick={() => openDraft(room, s)}
                />
              ))}
              {isToday && nowMin >= OPEN && nowMin <= CLOSE && <span className="room-now" style={{ left: `${pct(nowMin)}%` }} />}
              {reservations
                .filter((r) => r.roomId === room.roomId)
                .map((r) => {
                  const s = toMin(fmtTime(r.startAt))
                  const e = toMin(fmtTime(r.endAt))
                  return (
                    <button
                      key={r.reservationId}
                      type="button"
                      className={`room-block ${r.userId === me?.userId ? 'mine' : ''}`}
                      style={{ left: `${pct(s)}%`, width: `${pct(e) - pct(s)}%` }}
                      onClick={() => setSelected(r)}
                      title={`${fmtTime(r.startAt)}~${fmtTime(r.endAt)} ${r.title} (${r.userName})`}
                    >
                      <strong>{r.title}</strong>
                      <span>
                        {fmtTime(r.startAt)}~{fmtTime(r.endAt)} · {r.userName}
                      </span>
                    </button>
                  )
                })}
            </div>
          </div>
        ))}
        {isPending && <p className="muted small">불러오는 중…</p>}
        <p className="muted small room-help">빈 칸을 누르면 그 시간부터 1시간 예약 창이 열립니다. 30분 단위 · 08:00~21:00 · 최대 4시간</p>
      </div>

      <div className="panel">
        <div className="panel-header">
          <strong>내 예약</strong>
          <span className="muted small">{mine.length}건</span>
        </div>
        {mine.length === 0 ? (
          <p className="empty">다가오는 예약이 없습니다.</p>
        ) : (
          <ul className="simple-list">
            {mine.map((r) => (
              <li key={r.reservationId}>
                <span className="chip chip-company">{r.roomName}</span>
                <span className="nowrap">
                  {r.startAt.slice(5, 10).replace('-', '/')} {fmtTime(r.startAt)}~{fmtTime(r.endAt)}
                </span>
                <strong>{r.title}</strong>
                <button
                  type="button"
                  className="btn-sm right"
                  disabled={cancel.isPending}
                  onClick={() => confirm('예약을 취소할까요?') && cancel.mutate(r.reservationId)}
                >
                  취소
                </button>
              </li>
            ))}
          </ul>
        )}
        {cancel.error && <p className="error">{cancel.error.message}</p>}
      </div>

      {draft && (
        <Modal title={`${draft.room.roomName} 예약`} onClose={() => setDraft(null)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault()
              reserve.mutate(
                { roomId: draft.room.roomId, title: draft.title, startAt: `${date}T${draft.start}`, endAt: `${date}T${draft.end}` },
                { onSuccess: () => setDraft(null) },
              )
            }}
          >
            <label>
              회의 제목
              <input value={draft.title} maxLength={200} required autoFocus onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </label>
            <div className="form-row">
              <label>
                날짜
                <DatePicker value={date} min={todayString()} required onChange={setDate} />
              </label>
              <label>
                시간
                <span className="datetime-picker">
                  <select
                    value={draft.start}
                    onChange={(e) => {
                      const start = e.target.value
                      setDraft({ ...draft, start, end: toMin(draft.end) > toMin(start) ? draft.end : (SLOTS[SLOTS.indexOf(start) + 1] ?? '21:00') })
                    }}
                  >
                    {SLOTS.map((s) => (
                      <option key={s} value={s} disabled={isPast(s)}>
                        {s}
                      </option>
                    ))}
                  </select>
                  ~
                  <select value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })}>
                    {[...SLOTS.slice(1), '21:00']
                      .filter((s) => toMin(s) > toMin(draft.start) && toMin(s) - toMin(draft.start) <= 240)
                      .map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                  </select>
                </span>
              </label>
            </div>
            <p className="muted small">
              {draft.room.location} · 최대 {draft.room.capacity}명
            </p>
            {reserve.error && <p className="error">{reserve.error.message}</p>}
            <div className="form-actions">
              <button type="button" onClick={() => setDraft(null)}>
                닫기
              </button>
              <button type="submit" className="btn-primary" disabled={reserve.isPending}>
                예약하기
              </button>
            </div>
          </form>
        </Modal>
      )}

      {selected && (
        <Modal title="예약 정보" onClose={() => setSelected(null)}>
          <dl className="meta">
            <dt>회의</dt>
            <dd>
              <strong>{selected.title}</strong>
            </dd>
            <dt>회의실</dt>
            <dd>{selected.roomName}</dd>
            <dt>시간</dt>
            <dd>
              {selected.startAt.slice(0, 10)} {fmtTime(selected.startAt)} ~ {fmtTime(selected.endAt)}
            </dd>
            <dt>예약자</dt>
            <dd>
              {selected.userName} <span className="muted">{selected.deptName}</span>
            </dd>
          </dl>
          {cancel.error && <p className="error">{cancel.error.message}</p>}
          <div className="form-actions">
            {(selected.userId === me?.userId || me?.roles.includes('ADMIN')) && (
              <button
                type="button"
                className="btn-danger left"
                disabled={cancel.isPending}
                onClick={() => confirm('예약을 취소할까요?') && cancel.mutate(selected.reservationId, { onSuccess: () => setSelected(null) })}
              >
                예약 취소
              </button>
            )}
            <button type="button" onClick={() => setSelected(null)}>
              닫기
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
