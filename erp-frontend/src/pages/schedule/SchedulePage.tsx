import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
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
import { MonthPicker } from '../../shared/ui/MonthPicker'
import { UserPicker } from '../../entities/org/ui/UserPicker'
import { ProjectPicker } from '../../entities/project/ui/ProjectPicker'

const WEEK = ['일', '월', '화', '수', '목', '금', '토']

interface Editing {
  id?: number
  form: ScheduleInput
  project: { projectId: number; projectName: string } | null
  /** 읽기 전용일 때 보여 줄 등록자·참여자 이름 */
  ownerName?: string
  attendeeNames?: string[]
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
  const [params] = useSearchParams()
  // 알림 링크(/schedules?month=2026-12)로 들어오면 그 달을 연다.
  const [base, setBase] = useState(() => {
    const m = /^(\d{4})-(\d{2})$/.exec(params.get('month') ?? '')
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, 1) : new Date()
  })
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
      form: {
        scope: 'PERSONAL',
        title: '',
        memo: '',
        startAt: `${day}T09:00`,
        endAt: `${day}T10:00`,
        projectId: null,
        attendeeIds: [],
      },
      project: null,
      readOnly: false,
    })
  }

  function openItem(s: ScheduleItem) {
    const canEdit = s.ownerId === me?.userId || (s.scope === 'COMPANY' && isAdmin)
    setEditing({
      id: s.scheduleId,
      form: {
        scope: s.scope,
        title: s.title,
        memo: s.memo ?? '',
        startAt: s.startAt.slice(0, 16),
        endAt: s.endAt.slice(0, 16),
        projectId: s.projectId,
        attendeeIds: s.attendees.map((a) => a.userId),
      },
      project: s.projectId !== null ? { projectId: s.projectId, projectName: s.projectName ?? '' } : null,
      ownerName: s.ownerName,
      attendeeNames: s.attendees.map((a) => a.userName),
      readOnly: !canEdit,
    })
  }

  return (
    <section>
      <div className="page-header">
        <h1>일정 관리</h1>
        <div className="calendar-nav">
          <MonthPicker
            value={month}
            onChange={(m) => setBase(new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1, 1))}
          />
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
                  title={`${s.title} (${s.ownerName})${s.projectName ? ` · ${s.projectName}` : ''}${
                    s.attendees.length > 0 ? ` · 참여 ${s.attendees.map((a) => a.userName).join(', ')}` : ''
                  }`}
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
              {editing.readOnly ? (
                <dl className="schedule-meta">
                  <dt>등록</dt>
                  <dd>{editing.ownerName}</dd>
                  <dt>프로젝트</dt>
                  <dd>{editing.project?.projectName ?? '없음'}</dd>
                  <dt>참여자</dt>
                  <dd>{editing.attendeeNames?.length ? editing.attendeeNames.join(', ') : '없음'}</dd>
                </dl>
              ) : (
                <>
                  <ProjectPicker
                    value={editing.project}
                    onChange={(project) =>
                      setEditing({ ...editing, project, form: { ...editing.form, projectId: project?.projectId ?? null } })
                    }
                  />
                  <UserPicker
                    label="참여자"
                    placeholder="이름으로 검색해 추가 (추가된 사람에게 알림이 갑니다)"
                    value={editing.form.attendeeIds}
                    onChange={(attendeeIds) => setEditing({ ...editing, form: { ...editing.form, attendeeIds } })}
                  />
                </>
              )}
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
