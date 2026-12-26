import { useMemo, useState } from 'react'
import { useIsAdmin, useMe } from '../../entities/auth/api'
import {
  useDeleteSchedule,
  useMonthSchedules,
  useSaveSchedule,
  type ScheduleInput,
  type ScheduleItem,
} from '../../entities/schedule/api'
import { fmtTime, toDateString } from '../../shared/lib/format'
import { Modal } from '../../shared/ui/Modal'
import { DateTimePicker } from '../../shared/ui/DateTimePicker'

const WEEK = ['일', '월', '화', '수', '목', '금', '토']

interface Editing {
  id?: number
  form: ScheduleInput
  readOnly: boolean
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** 달력 첫 칸(그 달 1일이 속한 주의 일요일)부터 6주 42칸 */
function buildCells(base: Date) {
  const first = new Date(base.getFullYear(), base.getMonth(), 1)
  const start = new Date(first)
  start.setDate(1 - first.getDay())
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

export function SchedulePage() {
  const [base, setBase] = useState(() => new Date())
  const [editing, setEditing] = useState<Editing | null>(null)
  const month = monthKey(base)
  const { data = [], error } = useMonthSchedules(month)
  const { data: me } = useMe()
  const isAdmin = useIsAdmin()
  const save = useSaveSchedule()
  const remove = useDeleteSchedule()

  const cells = useMemo(() => buildCells(base), [base])
  const [todayStr] = useState(() => toDateString(new Date()))

  const byDay = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>()
    for (const cell of cells) {
      const day = toDateString(cell)
      map.set(
        day,
        data.filter((s) => s.startAt.slice(0, 10) <= day && s.endAt.slice(0, 10) >= day),
      )
    }
    return map
  }, [cells, data])

  function openNew(day: string) {
    setEditing({
      form: { scope: 'PERSONAL', title: '', memo: '', startAt: `${day}T09:00`, endAt: `${day}T10:00` },
      readOnly: false,
    })
  }

  function openItem(s: ScheduleItem) {
    const canEdit = s.ownerId === me?.userId || (s.scope === 'COMPANY' && isAdmin)
    setEditing({
      id: s.scheduleId,
      form: { scope: s.scope, title: s.title, memo: s.memo ?? '', startAt: s.startAt.slice(0, 16), endAt: s.endAt.slice(0, 16) },
      readOnly: !canEdit,
    })
  }

  function moveMonth(diff: number) {
    setBase((b) => new Date(b.getFullYear(), b.getMonth() + diff, 1))
  }

  return (
    <section>
      <div className="page-header">
        <h1>일정 관리</h1>
        <div className="calendar-nav">
          <button type="button" onClick={() => moveMonth(-1)}>
            ◀
          </button>
          <strong>
            {base.getFullYear()}년 {base.getMonth() + 1}월
          </strong>
          <button type="button" onClick={() => moveMonth(1)}>
            ▶
          </button>
          <button type="button" onClick={() => setBase(new Date())}>
            오늘
          </button>
          <button type="button" className="btn-primary" onClick={() => openNew(todayStr)}>
            + 일정 등록
          </button>
        </div>
      </div>
      <p className="muted small">
        <span className="chip chip-company">회사</span> 전체 공유 일정 · <span className="chip chip-personal">개인</span> 나만 보는
        일정 · 날짜 칸을 누르면 바로 등록합니다.
      </p>
      {error && <p className="error">{error.message}</p>}

      <div className="calendar">
        {WEEK.map((w, i) => (
          <div key={w} className={`calendar-head ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}`}>
            {w}
          </div>
        ))}
        {cells.map((cell) => {
          const day = toDateString(cell)
          const inMonth = cell.getMonth() === base.getMonth()
          return (
            <div
              key={day}
              className={`calendar-cell ${inMonth ? '' : 'out'} ${day === todayStr ? 'today' : ''}`}
              onClick={() => openNew(day)}
            >
              <div className={`calendar-date ${cell.getDay() === 0 ? 'sun' : cell.getDay() === 6 ? 'sat' : ''}`}>
                {cell.getDate()}
              </div>
              {(byDay.get(day) ?? []).slice(0, 3).map((s) => (
                <button
                  key={s.scheduleId}
                  type="button"
                  className={`calendar-event chip-${s.scope.toLowerCase()}`}
                  title={`${s.title} (${s.ownerName})`}
                  onClick={(e) => {
                    e.stopPropagation()
                    openItem(s)
                  }}
                >
                  {s.startAt.slice(0, 10) === day && fmtTime(s.startAt)} {s.title}
                </button>
              ))}
              {(byDay.get(day)?.length ?? 0) > 3 && (
                <div className="muted small">+{(byDay.get(day)?.length ?? 0) - 3}건</div>
              )}
            </div>
          )
        })}
      </div>

      {editing && (
        <Modal
          title={editing.readOnly ? '일정 보기' : editing.id ? '일정 수정' : '일정 등록'}
          onClose={() => setEditing(null)}
        >
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault()
              const body = { ...editing.form, startAt: `${editing.form.startAt}:00`, endAt: `${editing.form.endAt}:00` }
              save.mutate({ id: editing.id, body }, { onSuccess: () => setEditing(null) })
            }}
          >
            <fieldset disabled={editing.readOnly} className="plain">
              <label>
                구분
                <select
                  value={editing.form.scope}
                  onChange={(e) =>
                    setEditing({ ...editing, form: { ...editing.form, scope: e.target.value as ScheduleInput['scope'] } })
                  }
                >
                  <option value="PERSONAL">개인</option>
                  {(isAdmin || editing.form.scope === 'COMPANY') && <option value="COMPANY">회사(전체 공유)</option>}
                </select>
              </label>
              <label>
                제목
                <input
                  value={editing.form.title}
                  maxLength={200}
                  required
                  onChange={(e) => setEditing({ ...editing, form: { ...editing.form, title: e.target.value } })}
                />
              </label>
              <div className="form-row">
                <label>
                  시작
                  <DateTimePicker
                    value={editing.form.startAt}
                    required
                    stepMinutes={10}
                    onChange={(v) =>
                      setEditing({
                        ...editing,
                        form: { ...editing.form, startAt: v, endAt: editing.form.endAt < v ? v : editing.form.endAt },
                      })
                    }
                  />
                </label>
                <label>
                  종료
                  <DateTimePicker
                    value={editing.form.endAt}
                    min={editing.form.startAt}
                    required
                    stepMinutes={10}
                    onChange={(v) => setEditing({ ...editing, form: { ...editing.form, endAt: v } })}
                  />
                </label>
              </div>
              <label>
                메모
                <textarea
                  value={editing.form.memo}
                  maxLength={1000}
                  onChange={(e) => setEditing({ ...editing, form: { ...editing.form, memo: e.target.value } })}
                />
              </label>
            </fieldset>
            {(save.error ?? remove.error) && <p className="error">{(save.error ?? remove.error)?.message}</p>}
            <div className="form-actions">
              {editing.id !== undefined && !editing.readOnly && (
                <button
                  type="button"
                  className="btn-danger left"
                  onClick={() => {
                    const id = editing.id
                    if (id !== undefined && confirm('일정을 삭제할까요?')) {
                      remove.mutate(id, { onSuccess: () => setEditing(null) })
                    }
                  }}
                >
                  삭제
                </button>
              )}
              <button type="button" onClick={() => setEditing(null)}>
                닫기
              </button>
              {!editing.readOnly && (
                <button type="submit" className="btn-primary" disabled={save.isPending}>
                  저장
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}
