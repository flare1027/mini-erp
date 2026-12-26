import { useState } from 'react'
import { useStats, type LabelCount } from '../../entities/stats/api'

/** 라이브러리 없이 CSS 막대로 그린다(새 의존성 추가 없이). */
function BarList({ title, rows, unit }: { title: string; rows: LabelCount[]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  const total = rows.reduce((sum, r) => sum + r.count, 0)
  return (
    <div className="panel">
      <div className="panel-header">
        <strong>{title}</strong>
        <span className="muted small">
          합계 {total}
          {unit}
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="empty">데이터가 없습니다.</p>
      ) : (
        <ul className="bar-list">
          {rows.map((r) => (
            <li key={r.label}>
              <span className="bar-label">{r.label}</span>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${(r.count / max) * 100}%` }} />
              </span>
              <span className="bar-value">
                {r.count}
                {unit}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function StatsPage() {
  const [thisYear] = useState(() => new Date().getFullYear())
  const [year, setYear] = useState(thisYear)
  const { data, error, isPending } = useStats(year)
  const maxDays = Math.max(1, ...(data?.leaveByMonth.map((m) => m.days) ?? []))

  return (
    <section>
      <div className="page-header">
        <h1>통계</h1>
        <label>
          연도{' '}
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {[thisYear + 1, thisYear, thisYear - 1, thisYear - 2].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>
      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <>
          <div className="panel">
            <div className="panel-header">
              <strong>월별 휴가 사용일수 (승인 기준, {year}년)</strong>
            </div>
            <div className="column-chart">
              {data.leaveByMonth.map((m) => (
                <div key={m.month} className="column" title={`${m.month}: ${m.days}일 / ${m.requestCount}건`}>
                  <span className="column-value">{m.days > 0 ? m.days : ''}</span>
                  <span className="column-bar" style={{ height: `${(m.days / maxDays) * 100}%` }} />
                  <span className="column-label">{Number(m.month.slice(5))}월</span>
                </div>
              ))}
            </div>
          </div>
          <div className="stats-grid">
            <BarList title="부서별 인원" rows={data.employeesByDept} unit="명" />
            <BarList title="직급별 인원" rows={data.employeesByPosition} unit="명" />
            <BarList title={`휴가 결재 상태 (${year}년)`} rows={data.leaveByStatus} unit="건" />
            <BarList title="프로젝트 상태" rows={data.projectsByStatus} unit="개" />
            <BarList title="업무 진행 상태" rows={data.tasksByStatus} unit="건" />
            <BarList title="게시판별 글 수" rows={data.postsByBoard} unit="개" />
          </div>
        </>
      )}
    </section>
  )
}
