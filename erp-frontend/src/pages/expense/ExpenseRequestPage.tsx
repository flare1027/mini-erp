import { useState } from 'react'
import type { AttachmentItem } from '../../entities/attachment/api'
import { AttachmentBox } from '../../entities/attachment/ui/AttachmentBox'
import { useMe } from '../../entities/auth/api'
import { CodeSelect } from '../../entities/code/ui/CodeSelect'
import { useCancelExpense, useMyExpenses, useRequestExpense, type ExpenseInput } from '../../entities/expense/api'
import { todayString } from '../../shared/lib/calendar'
import { fmtDate } from '../../shared/lib/format'
import { won } from '../../shared/lib/money'
import { Modal } from '../../shared/ui/Modal'
import { Pagination } from '../../shared/ui/Pagination'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import { ExpenseDocument } from './ExpenseDocument'
import { ExpenseViewModal } from './ExpenseViewModal'

const empty = (): ExpenseInput => ({
  title: '',
  expenseDate: todayString(),
  payMethod: 'CORP_CARD',
  purpose: '',
  items: [{ category: 'MEAL', description: '', amount: 0 }],
})

export function ExpenseRequestPage() {
  const { data: me } = useMe()
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState<ExpenseInput | null>(null)
  const [viewing, setViewing] = useState<number | null>(null)
  const [files, setFiles] = useState<AttachmentItem[]>([])
  const { data, error, isPending } = useMyExpenses(status, page)
  const request = useRequestExpense()
  const cancel = useCancelExpense()

  const invalidLine = form?.items.some((l) => !l.category || !l.description.trim() || l.amount <= 0)

  return (
    <section>
      <div className="page-header">
        <h1>지출결의서</h1>
        <button type="button" className="btn-primary" onClick={() => {
            setForm(empty())
            setFiles([])
          }}>
          + 지출결의서 작성
        </button>
      </div>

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
          <table className="grid clickable">
            <thead>
              <tr>
                <th>문서번호</th>
                <th>제목</th>
                <th>지출일</th>
                <th>결제 수단</th>
                <th className="right-align">금액</th>
                <th>상태</th>
                <th>결재자</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    작성한 지출결의서가 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((e) => (
                <tr key={e.requestId} onClick={() => setViewing(e.requestId)}>
                  <td className="muted">#{e.requestId}</td>
                  <td>
                    <strong>{e.title}</strong>
                    {e.rejectReason && <div className="error small">반려: {e.rejectReason}</div>}
                  </td>
                  <td>{fmtDate(e.expenseDate)}</td>
                  <td>{e.payMethodName}</td>
                  <td className="right-align nowrap">
                    <strong>{won(e.totalAmount)}</strong>원
                  </td>
                  <td>
                    <StatusBadge code={e.status} label={e.statusName} />
                  </td>
                  <td>{e.approverName ?? '-'}</td>
                  <td>
                    {e.status === 'REQUESTED' && (
                      <button
                        type="button"
                        className="btn-sm"
                        disabled={cancel.isPending}
                        onClick={(ev) => {
                          ev.stopPropagation()
                          if (confirm('신청을 취소할까요?')) cancel.mutate(e.requestId)
                        }}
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

      {form && me && (
        <Modal title="지출결의서 작성" onClose={() => setForm(null)} wide>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault()
              request.mutate(
                { ...form, attachmentIds: files.map((f) => f.attachmentId) },
                { onSuccess: () => setForm(null) },
              )
            }}
          >
            <ExpenseDocument
              applicant={me}
              values={form}
              onChange={setForm}
              attachments={<AttachmentBox files={files} onChange={setFiles} />}
            />
            {invalidLine && <p className="muted small">모든 품목의 항목·내용·금액을 입력해 주세요.</p>}
            {request.error && <p className="error">{request.error.message}</p>}
            <div className="form-actions">
              <button type="button" onClick={() => setForm(null)}>
                닫기
              </button>
              <button type="submit" className="btn-primary" disabled={request.isPending || invalidLine}>
                결재 올리기
              </button>
            </div>
          </form>
        </Modal>
      )}

      {viewing != null && <ExpenseViewModal id={viewing} onClose={() => setViewing(null)} />}
    </section>
  )
}
