import { useState } from 'react'
import { CodeSelect } from '../../entities/code/ui/CodeSelect'
import { useCancelLeave, useLeaveBalance, useMyLeaves, useRequestLeave, type LeaveInput } from '../../entities/leave/api'
import { fmtDate, toDateString } from '../../shared/lib/format'
import { Modal } from '../../shared/ui/Modal'
import { Pagination } from '../../shared/ui/Pagination'
import { StatusBadge } from '../../shared/ui/StatusBadge'

const today = toDateString(new Date())
const EMPTY: LeaveInput = { leaveType: 'ANNUAL', startDate: today, endDate: today, reason: '' }

export function LeaveRequestPage() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const { data, error, isPending } = useMyLeaves(status, page)
  const { data: balance } = useLeaveBalance()
  const request = useRequestLeave()
  const cancel = useCancelLeave()

  const isHalf = form.leaveType.startsWith('HALF')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    request.mutate(
      { ...form, endDate: isHalf ? form.startDate : form.endDate },
      {
        onSuccess: () => {
          setOpen(false)
          setForm(EMPTY)
        },
      },
    )
  }

  return (
    <section>
      <div className="page-header">
        <h1>휴가 신청</h1>
        <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
          + 휴가 신청
        </button>
      </div>

      {balance && (
        <div className="stat-cards">
          <div className="stat-card">
            <span className="stat-label">부여</span>
            <strong>{balance.granted}일</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">사용</span>
            <strong>{balance.used}일</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">결재 대기</span>
            <strong>{balance.pending}일</strong>
          </div>
          <div className="stat-card highlight">
            <span className="stat-label">잔여</span>
            <strong>{balance.remaining}일</strong>
          </div>
        </div>
      )}

      <div className="search-bar">
        <label>
          상태{' '}
          <CodeSelect
            groupCode="LEAVE_STATUS"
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
      {cancel.error && <p className="error">{cancel.error.message}</p>}
      {data && (
        <>
          <table className="grid">
            <thead>
              <tr>
                <th>신청일</th>
                <th>종류</th>
                <th>기간</th>
                <th>일수</th>
                <th>사유</th>
                <th>상태</th>
                <th>결재자</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    신청 내역이 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((l) => (
                <tr key={l.requestId}>
                  <td>{fmtDate(l.createdAt)}</td>
                  <td>{l.leaveTypeName}</td>
                  <td>
                    {fmtDate(l.startDate)}
                    {l.startDate !== l.endDate && ` ~ ${fmtDate(l.endDate)}`}
                  </td>
                  <td>{l.days}</td>
                  <td>
                    {l.reason}
                    {l.rejectReason && <div className="error small">반려: {l.rejectReason}</div>}
                  </td>
                  <td>
                    <StatusBadge code={l.status} label={l.statusName} />
                  </td>
                  <td>{l.approverName ?? '-'}</td>
                  <td>
                    {l.status === 'REQUESTED' && (
                      <button
                        type="button"
                        className="btn-sm"
                        disabled={cancel.isPending}
                        onClick={() => confirm('신청을 취소할까요?') && cancel.mutate(l.requestId)}
                      >
                        취소
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}

      {open && (
        <Modal title="휴가 신청" onClose={() => setOpen(false)}>
          <form className="form" onSubmit={submit}>
            <label>
              종류
              <CodeSelect groupCode="LEAVE_TYPE" value={form.leaveType} onChange={(v) => setForm({ ...form, leaveType: v })} />
            </label>
            <div className="form-row">
              <label>
                {isHalf ? '날짜' : '시작일'}
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  required
                />
              </label>
              {!isHalf && (
                <label>
                  종료일
                  <input
                    type="date"
                    value={form.endDate}
                    min={form.startDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    required
                  />
                </label>
              )}
            </div>
            <label>
              사유
              <textarea value={form.reason} maxLength={500} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </label>
            <p className="muted small">주말은 일수에서 자동으로 빠집니다. 병가는 연차에서 차감되지 않습니다.</p>
            {request.error && <p className="error">{request.error.message}</p>}
            <div className="form-actions">
              <button type="button" onClick={() => setOpen(false)}>
                닫기
              </button>
              <button type="submit" className="btn-primary" disabled={request.isPending || !form.leaveType}>
                결재 올리기
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}
