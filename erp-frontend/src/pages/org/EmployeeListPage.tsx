import { useState } from 'react'
import { useMe } from '../../entities/auth/api'
import { CodeSelect } from '../../entities/code/ui/CodeSelect'
import { useDepts, useEmployees, useUpdateEmployee, type Employee, type EmployeeUpdate } from '../../entities/org/api'
import { fmtDate } from '../../shared/lib/format'
import { Modal } from '../../shared/ui/Modal'
import { Pagination } from '../../shared/ui/Pagination'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import { DatePicker } from '../../shared/ui/DatePicker'

const STATUS_NAMES: Record<string, string> = { ACTIVE: '재직', LOCKED: '잠금', RETIRED: '퇴사' }

export function EmployeeListPage() {
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [deptId, setDeptId] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<Employee | null>(null)
  const { data: depts = [] } = useDepts()
  const { data, error, isPending } = useEmployees({ keyword, deptId: deptId || undefined, page })

  return (
    <section>
      <h1>사원 관리</h1>
      <form
        className="search-bar"
        onSubmit={(e) => {
          e.preventDefault()
          setKeyword(input.trim())
          setPage(1)
        }}
      >
        <select
          value={deptId}
          onChange={(e) => {
            setDeptId(e.target.value)
            setPage(1)
          }}
        >
          <option value="">전체 부서</option>
          {depts.map((d) => (
            <option key={d.deptId} value={d.deptId}>
              {'　'.repeat(d.depth)}
              {d.deptName}
            </option>
          ))}
        </select>
        <input placeholder="이름 또는 아이디" value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">검색</button>
      </form>

      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <>
          <table className="grid">
            <thead>
              <tr>
                <th>아이디</th>
                <th>이름</th>
                <th>부서</th>
                <th>직급</th>
                <th>연락처</th>
                <th>입사일</th>
                <th>상태</th>
                <th>권한</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={9} className="empty">
                    사원이 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((emp) => (
                <tr key={emp.userId}>
                  <td>{emp.userId}</td>
                  <td>{emp.userName}</td>
                  <td>{emp.deptName ?? '-'}</td>
                  <td>{emp.positionName ?? '-'}</td>
                  <td>{emp.phone ?? '-'}</td>
                  <td>{fmtDate(emp.hireDate)}</td>
                  <td>
                    <StatusBadge code={emp.status} label={STATUS_NAMES[emp.status]} />
                  </td>
                  <td>{emp.roles?.includes('ADMIN') ? <span className="badge badge-info">관리자</span> : '사용자'}</td>
                  <td>
                    <button type="button" className="btn-sm" onClick={() => setEditing(emp)}>
                      수정
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
      {editing && <EmployeeEditModal employee={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

function EmployeeEditModal({ employee, onClose }: { employee: Employee; onClose: () => void }) {
  const { data: me } = useMe()
  const { data: depts = [] } = useDepts()
  const update = useUpdateEmployee()
  const [form, setForm] = useState<EmployeeUpdate>({
    deptId: employee.deptId ?? '',
    positionCode: employee.positionCode ?? '',
    phone: employee.phone ?? '',
    hireDate: employee.hireDate,
    status: employee.status,
    retireDate: employee.retireDate,
    admin: Boolean(employee.roles?.includes('ADMIN')),
  })
  const isSelf = me?.userId === employee.userId

  return (
    <Modal title={`사원 정보 수정 - ${employee.userName}`} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          update.mutate({ userId: employee.userId, body: form }, { onSuccess: onClose })
        }}
      >
        <div className="form-row">
          <label>
            부서
            <select value={form.deptId} onChange={(e) => setForm({ ...form, deptId: e.target.value })}>
              <option value="">미배정</option>
              {depts.map((d) => (
                <option key={d.deptId} value={d.deptId}>
                  {'　'.repeat(d.depth)}
                  {d.deptName}
                </option>
              ))}
            </select>
          </label>
          <label>
            직급
            <CodeSelect
              groupCode="POSITION"
              value={form.positionCode}
              placeholder="미지정"
              onChange={(v) => setForm({ ...form, positionCode: v })}
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            연락처
            <input value={form.phone} maxLength={20} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label>
            입사일
            <DatePicker value={form.hireDate ?? ''} onChange={(v) => setForm({ ...form, hireDate: v || null })} />
          </label>
        </div>
        <div className="form-row">
          <label>
            상태
            <select value={form.status} disabled={isSelf} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {Object.entries(STATUS_NAMES).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.admin}
              disabled={isSelf}
              onChange={(e) => setForm({ ...form, admin: e.target.checked })}
            />{' '}
            관리자 권한
          </label>
        </div>
        {form.status === 'RETIRED' && (
          <label>
            퇴사일 <span className="muted small">(비우면 오늘로 기록)</span>
            <DatePicker
              value={form.retireDate ?? ''}
              min={form.hireDate ?? undefined}
              onChange={(v) => setForm({ ...form, retireDate: v || null })}
            />
          </label>
        )}
        {isSelf && <p className="muted small">본인의 상태·관리자 권한은 바꿀 수 없습니다.</p>}
        {update.error && <p className="error">{update.error.message}</p>}
        <div className="form-actions">
          <button type="button" onClick={onClose}>
            닫기
          </button>
          <button type="submit" className="btn-primary" disabled={update.isPending}>
            저장
          </button>
        </div>
      </form>
    </Modal>
  )
}
