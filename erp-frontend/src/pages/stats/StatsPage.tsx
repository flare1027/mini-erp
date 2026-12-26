import { useState } from 'react'
import { useStats, type LabelCount } from '../../entities/stats/api'
import { Icon, type IconName } from '../../shared/ui/Icon'

// 차트 라이브러리를 추가하지 않고 CSS(높이·너비·conic-gradient)로만 그린다.

const PALETTE = ['#f2cf4a', '#8fbf5a', '#7fb3e0', '#ee8a4b', '#e99ac2', '#9b8fd9', '#5fc2b0']
const sum = (rows: { count: number }[]) => rows.reduce((s, r) => s + r.count, 0)

function KpiCard(props: {
  icon: IconName
  title: string
  value: string
  badge: string
  badgeTone: 'up' | 'down' | 'flat'
  caption: string
  bars: number[]
  color: string
}) {
  const max = Math.max(1, ...props.bars)
  return (
    <div className="panel kpi">
      <div className="kpi-head">
        <span className="kpi-icon" style={{ background: `${props.color}33`, color: props.color }}>
          <Icon name={props.icon} size={15} />
        </span>
        <strong>{props.title}</strong>
        <span className={`kpi-badge ${props.badgeTone}`}>{props.badge}</span>
      </div>
      <div className="kpi-value">{props.value}</div>
      <div className="kpi-caption" style={{ color: props.color }}>
        {props.caption}
      </div>
      <div className="mini-bars">
        {props.bars.map((v, i) => (
          <span
            key={i}
            className="mini-bar"
            style={{
              height: `${30 + (v / max) * 70}%`,
              background: v > 0 ? props.color : undefined,
            }}
            title={String(v)}
          />
        ))}
      </div>
    </div>
  )
}

function GradientBars({ title, rows, unit }: { title: string; rows: LabelCount[]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <div className="panel">
      <div className="panel-header">
        <strong>{title}</strong>
        <span className="muted small">
          합계 {sum(rows)}
          {unit}
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="empty">데이터가 없습니다.</p>
      ) : (
        <ul className="grad-bars">
          {rows.map((r, i) => {
            const c = PALETTE[(i + 1) % PALETTE.length]
            return (
              <li key={r.label}>
                <div className="grad-bar-label">
                  <span>{r.label}</span>
                  <span className="muted small">최대 {max}</span>
                </div>
                <div className="grad-track">
                  <span
                    className="grad-fill"
                    style={{ width: `${Math.max(14, (r.count / max) * 100)}%`, background: `linear-gradient(90deg, #ffffff00, ${c})` }}
                  >
                    <span className="grad-bubble">
                      {r.count}
                      {unit}
                    </span>
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Donut({ title, rows, unit }: { title: string; rows: LabelCount[]; unit: string }) {
  const total = sum(rows)
  const stops = rows.map((r, i) => {
    const before = sum(rows.slice(0, i))
    const from = (before / Math.max(1, total)) * 360
    const to = ((before + r.count) / Math.max(1, total)) * 360
    return `${PALETTE[i % PALETTE.length]} ${from}deg ${to}deg`
  })
  return (
    <div className="panel">
      <div className="panel-header">
        <strong>{title}</strong>
      </div>
      {total === 0 ? (
        <p className="empty">데이터가 없습니다.</p>
      ) : (
        <div className="donut-wrap">
          <div className="donut" style={{ background: `conic-gradient(${stops.join(', ')})` }}>
            <div className="donut-hole">
              <strong>{total}</strong>
              <span className="muted small">{unit}</span>
            </div>
          </div>
          <ul className="legend">
            {rows.map((r, i) => (
              <li key={r.label}>
                <span className="legend-dot" style={{ background: PALETTE[i % PALETTE.length] }} />
                <span>{r.label}</span>
                <strong>{Math.round((r.count / total) * 100)}%</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function StatsPage() {
  const [thisYear] = useState(() => new Date().getFullYear())
  const [thisMonth] = useState(() => new Date().getMonth()) // 0-11
  const [year, setYear] = useState(thisYear)
  const { data, error, isPending } = useStats(year)

  const months = data?.leaveByMonth ?? []
  const maxDays = Math.max(1, ...months.map((m) => m.days))
  const maxReq = Math.max(1, ...months.map((m) => m.requestCount))
  const totalDays = months.reduce((s, m) => s + m.days, 0)
  const cur = year === thisYear ? (months[thisMonth]?.days ?? 0) : 0
  const prev = year === thisYear && thisMonth > 0 ? (months[thisMonth - 1]?.days ?? 0) : 0
  const leaveDiff = cur - prev

  const headcount = sum(data?.employeesByDept ?? [])
  const leaveTotal = sum(data?.leaveByStatus ?? [])
  const approvedCount = data?.leaveByStatus.find((s) => s.label === '승인')?.count ?? 0
  const waiting = data?.leaveByStatus.find((s) => s.label === '결재 대기')?.count ?? 0
  const approveRate = leaveTotal ? Math.round((approvedCount / leaveTotal) * 100) : 0
  const tasks = data?.tasksByStatus ?? []
  const taskTotal = sum(tasks)
  const doneTasks = tasks.find((t) => t.label === '완료')?.count ?? 0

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
        <div className="stats-dash">
          <div className="kpi-row">
            <KpiCard
              icon="users"
              title="전체 인원"
              value={`${headcount}명`}
              badge={`${data.employeesByDept.length}개 부서`}
              badgeTone="flat"
              caption="부서별 인원"
              bars={data.employeesByDept.map((d) => d.count)}
              color="#8fbf5a"
            />
            <KpiCard
              icon="sun"
              title={`${year}년 휴가 사용`}
              value={`${totalDays}일`}
              badge={`${leaveDiff >= 0 ? '▲' : '▼'} ${Math.abs(leaveDiff)}일`}
              badgeTone={leaveDiff > 0 ? 'up' : leaveDiff < 0 ? 'down' : 'flat'}
              caption="지난달 대비"
              bars={months.map((m) => m.days)}
              color="#e9bf2c"
            />
            <KpiCard
              icon="approval"
              title="휴가 결재"
              value={`${leaveTotal}건`}
              badge={`승인율 ${approveRate}%`}
              badgeTone={approveRate >= 80 ? 'up' : 'down'}
              caption={`결재 대기 ${waiting}건`}
              bars={data.leaveByStatus.map((s) => s.count)}
              color="#ee8a4b"
            />
            <KpiCard
              icon="project"
              title="업무 완료율"
              value={`${taskTotal ? Math.round((doneTasks / taskTotal) * 100) : 0}%`}
              badge={`${doneTasks}/${taskTotal}건`}
              badgeTone="flat"
              caption={`프로젝트 ${sum(data.projectsByStatus)}개`}
              bars={tasks.map((t) => t.count)}
              color="#7fb3e0"
            />
          </div>

          <div className="stats-main">
            <div className="panel">
              <div className="panel-header">
                <strong className="with-legend">
                  월별 휴가 현황
                  <span className="legend-inline">
                    <span className="legend-dot" style={{ background: '#e4e7ea' }} /> 신청 건수
                    <span className="legend-dot" style={{ background: '#f2cf4a' }} /> 사용 일수
                  </span>
                </strong>
                <span className="muted small">승인 기준 · {year}년</span>
              </div>
              <div className="capsule-chart">
                <div className="capsule-axis">
                  {[1, 0.75, 0.5, 0.25, 0].map((t) => (
                    <span key={t}>{Math.round(maxDays * t * 10) / 10}</span>
                  ))}
                </div>
                {months.map((m) => (
                  <div key={m.month} className="capsule-col" title={`${m.month}: ${m.days}일 / ${m.requestCount}건`}>
                    <div className="capsule-track" style={{ height: `${35 + (m.requestCount / maxReq) * 65}%` }}>
                      <div className="capsule-fill" style={{ height: `${(m.days / maxDays) * 100}%` }}>
                        {m.days > 0 && <span className="capsule-dot">{m.days}</span>}
                      </div>
                    </div>
                    <span className="capsule-label">{Number(m.month.slice(5))}월</span>
                  </div>
                ))}
              </div>
            </div>
            <GradientBars title="부서별 인원" rows={data.employeesByDept} unit="명" />
          </div>

          <div className="stats-bottom">
            <Donut title={`휴가 결재 상태 (${year}년)`} rows={data.leaveByStatus} unit="건" />
            <Donut title="업무 진행 상태" rows={data.tasksByStatus} unit="건" />
            <GradientBars title="직급별 인원" rows={data.employeesByPosition} unit="명" />
            <Donut title="게시판별 글 수" rows={data.postsByBoard} unit="개" />
          </div>
        </div>
      )}
    </section>
  )
}
