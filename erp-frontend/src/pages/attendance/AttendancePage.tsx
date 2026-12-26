import { useEffect, useState } from 'react'
import { useIsAdmin } from '../../entities/auth/api'
import { useCheck, useMonthAttendance, useTeamAttendance, useTodayAttendance } from '../../entities/attendance/api'
import { fmtTime } from '../../shared/lib/format'
import { Icon } from '../../shared/ui/Icon'
import { MonthPicker } from '../../shared/ui/MonthPicker'

const TEAM_STATUS: Record<string, [string, string]> = {
  WORKING: ['근무 중', 'badge-ok'],
  DONE: ['퇴근', 'badge-info'],
  LEAVE: ['휴가', 'badge-warn'],
  ABSENT: ['미출근', 'badge-mute'],
}
const WEEK = ['일', '월', '화', '수', '목', '금', '토']

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

export function AttendancePage() {
  const isAdmin = useIsAdmin()
  const now = useNow()
  const [tab, setTab] = useState<'me' | 'team'>('me')
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const { data: today } = useTodayAttendance()
  const { data, isPending, error } = useMonthAttendance(month)
  const { data: team = [] } = useTeamAttendance(isAdmin && tab === 'team')
  const check = useCheck()

  const clock = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  const dateLabel = now.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
  const state = !today ? 'before' : today.checkOut ? 'done' : 'working'

  return (
    <section>
      <div className="page-header">
        <h1>출퇴근</h1>
        {isAdmin && (
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button type="button" className={tab === 'me' ? 'active' : ''} onClick={() => setTab('me')}>
              내 근태
            </button>
            <button type="button" className={tab === 'team' ? 'active' : ''} onClick={() => setTab('team')}>
              오늘 전체 현황
            </button>
          </div>
        )}
      </div>

      {tab === 'me' && (
        <>
          <div className="attend-hero">
            <div>
              <p className="attend-date">{dateLabel}</p>
              <p className="attend-clock">{clock}</p>
              <p className="attend-state">
                {state === 'before' && '아직 출근 전이에요.'}
                {state === 'working' && (
                  <>
                    {fmtTime(today?.checkIn)}에 출근했어요{today?.lateYn === 'Y' && <span className="pill pill-peach">지각</span>}
                  </>
                )}
                {state === 'done' && `오늘 ${today?.workHours ?? 0}시간 근무했어요. 수고하셨습니다!`}
              </p>
            </div>
            <div className="attend-actions">
              <div className="attend-times">
                <div>
                  <span>출근</span>
                  <strong>{fmtTime(today?.checkIn) || '--:--'}</strong>
                </div>
                <div>
                  <span>퇴근</span>
                  <strong>{fmtTime(today?.checkOut) || '--:--'}</strong>
                </div>
              </div>
              <div className="attend-buttons">
                <button
                  type="button"
                  className="attend-btn in"
                  disabled={state !== 'before' || check.isPending}
                  onClick={() => check.mutate('in')}
                >
                  <Icon name="sun" /> 출근하기
                </button>
                <button
                  type="button"
                  className="attend-btn out"
                  disabled={state !== 'working' || check.isPending}
                  onClick={() => confirm('퇴근할까요?') && check.mutate('out')}
                >
                  <Icon name="logout" /> 퇴근하기
                </button>
              </div>
              {check.error && <p className="error small">{check.error.message}</p>}
            </div>
          </div>

          <div className="page-header" style={{ marginTop: 22 }}>
            <MonthPicker value={month} onChange={setMonth} />
          </div>
          {isPending && <p>불러오는 중…</p>}
          {error && <p className="error">{error.message}</p>}
          {data && (
            <>
              <div className="stat-cards">
                <div className="stat-card">
                  <span className="stat-label">근무일</span>
                  <strong>{data.summary.workDays}일</strong>
                </div>
                <div className="stat-card">
                  <span className="stat-label">지각</span>
                  <strong>{data.summary.lateDays}회</strong>
                </div>
                <div className="stat-card">
                  <span className="stat-label">총 근무시간</span>
                  <strong>{data.summary.totalHours}시간</strong>
                </div>
                <div className="stat-card">
                  <span className="stat-label">하루 평균</span>
                  <strong>{data.summary.avgHours}시간</strong>
                </div>
              </div>
              <table className="grid">
                <thead>
                  <tr>
                    <th>날짜</th>
                    <th>출근</th>
                    <th>퇴근</th>
                    <th>근무시간</th>
                    <th>상태</th>
                  </tr>
                </thead>
                <tbody>
                  {data.records.length === 0 && (
                    <tr>
                      <td colSpan={5} className="empty">
                        출근 기록이 없습니다.
                      </td>
                    </tr>
                  )}
                  {data.records.map((r) => {
                    const dow = new Date(`${r.workDate}T00:00:00`).getDay()
                    return (
                      <tr key={r.workDate}>
                        <td>
                          {r.workDate} <span className={`muted ${dow === 0 ? 'sun' : dow === 6 ? 'sat' : ''}`}>({WEEK[dow]})</span>
                        </td>
                        <td>{fmtTime(r.checkIn)}</td>
                        <td>{fmtTime(r.checkOut) || '-'}</td>
                        <td>
                          {r.workHours != null ? (
                            <span className="hours-cell">
                              <span className="progress">
                                <span className="progress-bar" style={{ width: `${Math.min(100, (r.workHours / 10) * 100)}%` }} />
                              </span>
                              {r.workHours}h
                            </span>
                          ) : (
                            <span className="muted">근무 중</span>
                          )}
                        </td>
                        <td>
                          {r.lateYn === 'Y' ? <span className="badge badge-warn">지각</span> : <span className="badge badge-ok">정상</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </>
          )}
        </>
      )}

      {tab === 'team' && (
        <>
          <div className="stat-cards">
            {Object.entries(TEAM_STATUS).map(([code, [label]]) => (
              <div key={code} className="stat-card">
                <span className="stat-label">{label}</span>
                <strong>{team.filter((t) => t.status === code).length}명</strong>
              </div>
            ))}
          </div>
          <table className="grid">
            <thead>
              <tr>
                <th>이름</th>
                <th>부서</th>
                <th>출근</th>
                <th>퇴근</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {team.map((t) => (
                <tr key={t.userId}>
                  <td>
                    <strong>{t.userName}</strong> <span className="muted small">{t.positionName}</span>
                  </td>
                  <td>{t.deptName ?? '-'}</td>
                  <td>{fmtTime(t.checkIn) || '-'}</td>
                  <td>{fmtTime(t.checkOut) || '-'}</td>
                  <td>
                    <span className={`badge ${TEAM_STATUS[t.status][1]}`}>{TEAM_STATUS[t.status][0]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
