import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useIsAdmin } from '../../entities/auth/api'
import { CodeSelect } from '../../entities/code/ui/CodeSelect'
import { useProjects } from '../../entities/project/api'
import { fmtDate } from '../../shared/lib/format'
import { Pagination } from '../../shared/ui/Pagination'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import { ProjectFormModal } from './ProjectFormModal'

export function ProjectListPage() {
  const navigate = useNavigate()
  const isAdmin = useIsAdmin()
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [creating, setCreating] = useState(false)
  const { data, error, isPending } = useProjects(status, page)

  return (
    <section>
      <div className="page-header">
        <h1>프로젝트</h1>
        {isAdmin && (
          <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
            + 프로젝트 등록
          </button>
        )}
      </div>
      <div className="search-bar">
        <label>
          상태{' '}
          <CodeSelect
            groupCode="PROJECT_STATUS"
            value={status}
            placeholder="전체"
            onChange={(v) => {
              setStatus(v)
              setPage(1)
            }}
          />
        </label>
      </div>

      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <>
          <table className="grid clickable">
            <thead>
              <tr>
                <th>프로젝트명</th>
                <th style={{ width: 100 }}>상태</th>
                <th style={{ width: 110 }}>매니저</th>
                <th style={{ width: 210 }}>기간</th>
                <th style={{ width: 200 }}>진척도</th>
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    프로젝트가 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((p) => {
                const pct = p.taskCount ? Math.round((p.doneCount / p.taskCount) * 100) : 0
                return (
                  <tr key={p.projectId} onClick={() => navigate(`/projects/${p.projectId}`)}>
                    <td>
                      <strong>{p.projectName}</strong>
                      {p.description && <div className="muted small">{p.description}</div>}
                    </td>
                    <td>
                      <StatusBadge code={p.status} label={p.statusName} />
                    </td>
                    <td>{p.managerName}</td>
                    <td className="nowrap">
                      {fmtDate(p.startDate)} ~ {fmtDate(p.endDate)}
                    </td>
                    <td>
                      <div className="progress">
                        <div className="progress-bar" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="muted small">
                        {pct}% ({p.doneCount}/{p.taskCount})
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
      {creating && <ProjectFormModal onClose={() => setCreating(false)} />}
    </section>
  )
}
