import { useState } from 'react'
import { useApprovalInbox, useApproveLeave, useRejectLeave, type LeaveItem } from '../../entities/leave/api'
import { fmtDate, fmtDateTime } from '../../shared/lib/format'
import { Modal } from '../../shared/ui/Modal'
import { Pagination } from '../../shared/ui/Pagination'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import { LeaveViewModal } from './LeaveViewModal'

const TABS = [
  { value: 'REQUESTED', label: '결재 대기' },
  { value: 'APPROVED', label: '승인' },
  { value: 'REJECTED', label: '반려' },
]

export function ApprovalInboxPage() {
  const [status, setStatus] = useState('REQUESTED')
  const [page, setPage] = useState(1)
  const [rejecting, setRejecting] = useState<LeaveItem | null>(null)
  const [reason, setReason] = useState('')
  const [viewing, setViewing] = useState<LeaveItem | null>(null)
  const { data, error, isPending } = useApprovalInbox(status, page)
  const approve = useApproveLeave()
  const reject = useRejectLeave()

  const actionError = approve.error ?? reject.error

  return (
    <section>
      <h1>결재함</h1>
      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={status === t.value ? 'active' : ''}
            onClick={() => {
              setStatus(t.value)
              setPage(1)
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {actionError && <p className="error">{actionError.message}</p>}
      {data && (
        <>
          <table className="grid clickable">
            <thead>
              <tr>
                <th>신청자</th>
                <th>부서</th>
                <th>종류</th>
                <th>기간</th>
                <th>일수</th>
                <th>사유</th>
                <th>상태</th>
                <th>{status === 'REQUESTED' ? '처리' : '처리일시'}</th>
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    문서가 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((l) => (
                <tr key={l.requestId} onClick={() => setViewing(l)}>
                  <td>{l.userName}</td>
                  <td>{l.deptName ?? '-'}</td>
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
                  <td className="nowrap" onClick={(e) => e.stopPropagation()}>
                    {l.status === 'REQUESTED' ? (
                      <>
                        <button
                          type="button"
                          className="btn-sm btn-primary"
                          disabled={approve.isPending}
                          onClick={() => confirm(`${l.userName}님의 휴가를 승인할까요?`) && approve.mutate(l.requestId)}
                        >
                          승인
                        </button>{' '}
                        <button
                          type="button"
                          className="btn-sm btn-danger"
                          onClick={() => {
                            setReason('')
                            setRejecting(l)
                          }}
                        >
                          반려
                        </button>
                      </>
                    ) : (
                      <>
                        {fmtDateTime(l.processedAt)}
                        <div className="muted small">{l.approverName}</div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}

      {viewing && (
        <LeaveViewModal
          leave={viewing}
          onClose={() => setViewing(null)}
          actions={
            viewing.status === 'REQUESTED' && (
              <>
                <button
                  type="button"
                  className="btn-danger left"
                  onClick={() => {
                    setReason('')
                    setRejecting(viewing)
                    setViewing(null)
                  }}
                >
                  반려
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={approve.isPending}
                  onClick={() =>
                    confirm(`${viewing.userName}님의 휴가를 승인할까요?`) &&
                    approve.mutate(viewing.requestId, { onSuccess: () => setViewing(null) })
                  }
                >
                  승인
                </button>
              </>
            )
          }
        />
      )}

      {rejecting && (
        <Modal title={`반려 - ${rejecting.userName}`} onClose={() => setRejecting(null)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault()
              reject.mutate({ id: rejecting.requestId, reason }, { onSuccess: () => setRejecting(null) })
            }}
          >
            <label>
              반려 사유
              <textarea value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} required autoFocus />
            </label>
            <div className="form-actions">
              <button type="button" onClick={() => setRejecting(null)}>
                닫기
              </button>
              <button type="submit" className="btn-danger" disabled={reject.isPending}>
                반려
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}
