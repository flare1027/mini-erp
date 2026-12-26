import { useState } from 'react'
import { useApproveExpense, useExpenseInbox, useRejectExpense, type ExpenseListItem } from '../../entities/expense/api'
import { fmtDate, fmtDateTime } from '../../shared/lib/format'
import { won } from '../../shared/lib/money'
import { Modal } from '../../shared/ui/Modal'
import { Pagination } from '../../shared/ui/Pagination'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import { STATUS_TABS } from '../approval/statusTabs'
import { ExpenseViewModal } from './ExpenseViewModal'

export function ExpenseInbox() {
  const [status, setStatus] = useState('REQUESTED')
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState<number | null>(null)
  const [rejecting, setRejecting] = useState<ExpenseListItem | null>(null)
  const [reason, setReason] = useState('')
  const { data, error, isPending } = useExpenseInbox(status, page)
  const approve = useApproveExpense()
  const reject = useRejectExpense()
  const actionError = approve.error ?? reject.error

  function approveDoc(e: { requestId: number; userName: string; totalAmount: number }, done?: () => void) {
    if (confirm(`${e.userName}님의 지출결의서(${won(e.totalAmount)}원)를 승인할까요?`)) {
      approve.mutate(e.requestId, { onSuccess: done })
    }
  }

  return (
    <>
      <div className="tabs">
        {STATUS_TABS.map((t) => (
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
                <th>제목</th>
                <th>지출일</th>
                <th className="right-align">금액</th>
                <th>상태</th>
                <th>{status === 'REQUESTED' ? '처리' : '처리일시'}</th>
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    문서가 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((e) => (
                <tr key={e.requestId} onClick={() => setViewing(e.requestId)}>
                  <td>{e.userName}</td>
                  <td>{e.deptName ?? '-'}</td>
                  <td>{e.title}</td>
                  <td>{fmtDate(e.expenseDate)}</td>
                  <td className="right-align nowrap">
                    <strong>{won(e.totalAmount)}</strong>원
                  </td>
                  <td>
                    <StatusBadge code={e.status} label={e.statusName} />
                  </td>
                  <td className="nowrap" onClick={(ev) => ev.stopPropagation()}>
                    {e.status === 'REQUESTED' ? (
                      <>
                        <button type="button" className="btn-sm btn-primary" disabled={approve.isPending} onClick={() => approveDoc(e)}>
                          승인
                        </button>{' '}
                        <button
                          type="button"
                          className="btn-sm btn-danger"
                          onClick={() => {
                            setReason('')
                            setRejecting(e)
                          }}
                        >
                          반려
                        </button>
                      </>
                    ) : (
                      <>
                        {fmtDateTime(e.processedAt)}
                        <div className="muted small">{e.approverName}</div>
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

      {viewing != null && (
        <ExpenseViewModal
          id={viewing}
          onClose={() => setViewing(null)}
          actions={
            <>
              <button
                type="button"
                className="btn-danger left"
                onClick={() => {
                  const doc = data?.content.find((d) => d.requestId === viewing)
                  if (doc) {
                    setReason('')
                    setRejecting(doc)
                  }
                  setViewing(null)
                }}
              >
                반려
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={approve.isPending}
                onClick={() => {
                  const doc = data?.content.find((d) => d.requestId === viewing)
                  if (doc) approveDoc(doc, () => setViewing(null))
                }}
              >
                승인
              </button>
            </>
          }
        />
      )}

      {rejecting && (
        <Modal title={`반려 - ${rejecting.title}`} onClose={() => setRejecting(null)}>
          <form
            className="form"
            onSubmit={(ev) => {
              ev.preventDefault()
              reject.mutate({ id: rejecting.requestId, reason }, { onSuccess: () => setRejecting(null) })
            }}
          >
            <label>
              반려 사유
              <textarea value={reason} maxLength={500} required onChange={(ev) => setReason(ev.target.value)} />
            </label>
            {reject.error && <p className="error">{reject.error.message}</p>}
            <div className="form-actions">
              <button type="button" onClick={() => setRejecting(null)}>
                닫기
              </button>
              <button type="submit" className="btn-danger" disabled={reject.isPending}>
                반려하기
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
