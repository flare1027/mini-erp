import { useState } from 'react'
import { useDepts, useEmployees } from '../../entities/org/api'

export function OrgChartPage() {
  const { data: depts = [], error } = useDepts()
  const [selected, setSelected] = useState<string | null>(null)
  const { data: members } = useEmployees({ deptId: selected ?? undefined, page: 1, size: 100 })
  const selectedDept = depts.find((d) => d.deptId === selected)

  return (
    <section>
      <h1>조직도</h1>
      {error && <p className="error">{error.message}</p>}
      <div className="two-col org">
        <div className="panel">
          <div className="panel-header">
            <strong>부서</strong>
            <button type="button" className="btn-text small" onClick={() => setSelected(null)}>
              전체 보기
            </button>
          </div>
          <ul className="tree">
            {depts.map((d) => (
              <li key={d.deptId} style={{ paddingLeft: d.depth * 20 }}>
                <button
                  type="button"
                  className={`tree-node ${selected === d.deptId ? 'active' : ''}`}
                  onClick={() => setSelected(d.deptId)}
                >
                  {d.depth === 0 ? '🏢' : d.depth === 1 ? '📁' : '👥'} {d.deptName}
                  {d.memberCount > 0 && <span className="muted small"> ({d.memberCount})</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel">
          <div className="panel-header">
            <strong>{selectedDept ? `${selectedDept.deptName} (하위 부서 포함)` : '전체 구성원'}</strong>
            <span className="muted small">{members?.totalElements ?? 0}명</span>
          </div>
          <div className="member-grid">
            {members?.content.length === 0 && <p className="empty">구성원이 없습니다.</p>}
            {members?.content.map((m) => (
              <div key={m.userId} className="member-card">
                <div className="avatar">{m.userName.slice(0, 1)}</div>
                <div>
                  <strong>{m.userName}</strong> <span className="muted">{m.positionName}</span>
                  <div className="muted small">{m.deptName ?? '부서 미배정'}</div>
                  <div className="small">{m.email}</div>
                  <div className="small">{m.phone}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
