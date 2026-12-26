import type { ReactNode } from 'react'
import { CodeSelect } from '../../entities/code/ui/CodeSelect'
import type { ExpenseHeader, ExpenseInput, ExpenseLine } from '../../entities/expense/api'
import type { Applicant } from '../approval/LeaveDocument'
import { todayString } from '../../shared/lib/calendar'
import { fmtDate } from '../../shared/lib/format'
import { koreanAmount, won } from '../../shared/lib/money'
import { DatePicker } from '../../shared/ui/DatePicker'

// 종이 지출결의서 양식. 작성(onChange 있음)과 조회(header·items)에 같이 쓴다.

interface WriteProps {
  applicant: Applicant
  values: ExpenseInput
  onChange: (v: ExpenseInput) => void
}

interface ViewProps {
  header: ExpenseHeader
  items: ExpenseLine[]
}

type Props = ((WriteProps & { header?: undefined }) | (ViewProps & { applicant?: undefined })) & {
  /** ※ 첨부 줄 아래에 들어갈 첨부파일 칸 */
  attachments?: ReactNode
}

export function ExpenseDocument(props: Props) {
  const editable = props.header === undefined
  const applicant: Applicant = editable ? props.applicant : props.header
  const v = editable ? props.values : null
  const h = editable ? null : props.header
  const lines = editable
    ? props.values.items
    : props.items.map((i) => ({ category: i.categoryName ?? i.category, description: i.description, amount: i.amount }))
  const total = lines.reduce((s, l) => s + (Number(l.amount) || 0), 0)
  const set = (patch: Partial<ExpenseInput>) => editable && props.onChange({ ...props.values, ...patch })
  const setLine = (i: number, patch: Partial<ExpenseInput['items'][number]>) =>
    v && set({ items: v.items.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) })
  const approved = h?.status === 'APPROVED'
  const rejected = h?.status === 'REJECTED'
  const written = h ? h.createdAt : todayString()

  return (
    <div className="leave-doc">
      <div className="doc-top">
        <h2 className="doc-title">지 출 결 의 서</h2>
        <table className="doc-sign">
          <tbody>
            <tr>
              <th>신청</th>
              <th>결재</th>
            </tr>
            <tr>
              <td>
                <span className="stamp">{applicant.userName}</span>
              </td>
              <td>
                {approved || rejected ? (
                  <span className={rejected ? 'stamp stamp-reject' : 'stamp'}>{rejected ? '반려' : h?.approverName}</span>
                ) : (
                  <span className="doc-blank small">{h?.statusName ?? '대기'}</span>
                )}
              </td>
            </tr>
            <tr>
              <td className="small">{fmtDate(written)}</td>
              <td className="small">{h?.processedAt ? fmtDate(h.processedAt) : '-'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <table className="doc-table">
        <colgroup>
          <col style={{ width: '14%' }} />
          <col style={{ width: '19%' }} />
          <col style={{ width: '14%' }} />
          <col style={{ width: '19%' }} />
          <col style={{ width: '14%' }} />
          <col style={{ width: '20%' }} />
        </colgroup>
        <tbody>
          <tr>
            <th colSpan={6} className="doc-section">
              기안자
            </th>
          </tr>
          <tr>
            <th>소속</th>
            <td>{applicant.parentDeptName ?? '-'}</td>
            <th>부서명</th>
            <td>{applicant.deptName ?? '-'}</td>
            <th>성명</th>
            <td>
              {applicant.userName} {applicant.positionName}
            </td>
          </tr>
          <tr>
            <th colSpan={6} className="doc-section">
              지출 내역
            </th>
          </tr>
          <tr>
            <th>제목</th>
            <td colSpan={5} className="doc-left">
              {v ? (
                <input className="doc-input" value={v.title} maxLength={200} placeholder="예) 12월 팀 회식비" required onChange={(e) => set({ title: e.target.value })} />
              ) : (
                h?.title
              )}
            </td>
          </tr>
          <tr>
            <th>지출일</th>
            <td colSpan={2} className="doc-left">
              {v ? <DatePicker value={v.expenseDate} max={todayString()} required onChange={(d) => set({ expenseDate: d })} /> : fmtDate(h?.expenseDate)}
            </td>
            <th>결제 수단</th>
            <td colSpan={2} className="doc-left">
              {v ? <CodeSelect groupCode="PAY_METHOD" value={v.payMethod} onChange={(c) => set({ payMethod: c })} /> : h?.payMethodName}
            </td>
          </tr>
          <tr>
            <th>지출 목적</th>
            <td colSpan={5}>
              {v ? (
                <textarea className="short" value={v.purpose} maxLength={1000} placeholder="지출 목적과 참석자 등을 적어 주세요." onChange={(e) => set({ purpose: e.target.value })} />
              ) : (
                <div className="doc-text short">{h?.purpose}</div>
              )}
            </td>
          </tr>
          <tr className="doc-items-head">
            <th>No</th>
            <th>항목</th>
            <th colSpan={2}>내용</th>
            <th colSpan={2}>금액(원)</th>
          </tr>
          {lines.map((l, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>
                {v ? (
                  <CodeSelect groupCode="EXPENSE_CATEGORY" value={l.category} placeholder="선택" onChange={(c) => setLine(i, { category: c })} />
                ) : (
                  l.category
                )}
              </td>
              <td colSpan={2} className="doc-left">
                {v ? (
                  <input className="doc-input" value={l.description} maxLength={200} required placeholder="사용처·내용" onChange={(e) => setLine(i, { description: e.target.value })} />
                ) : (
                  l.description
                )}
              </td>
              <td colSpan={2} className="doc-right">
                {v ? (
                  <span className="amount-input">
                    <input
                      className="doc-input"
                      inputMode="numeric"
                      value={l.amount ? won(l.amount) : ''}
                      required
                      placeholder="0"
                      onChange={(e) => setLine(i, { amount: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                    />
                    {v.items.length > 1 && (
                      <button type="button" className="btn-text danger" onClick={() => set({ items: v.items.filter((_, idx) => idx !== i) })} aria-label="품목 삭제">
                        ✕
                      </button>
                    )}
                  </span>
                ) : (
                  won(l.amount)
                )}
              </td>
            </tr>
          ))}
          {v && v.items.length < 20 && (
            <tr>
              <td colSpan={6}>
                <button type="button" className="btn-sm" onClick={() => set({ items: [...v.items, { category: '', description: '', amount: 0 }] })}>
                  + 품목 추가
                </button>
              </td>
            </tr>
          )}
          <tr className="doc-total">
            <th colSpan={2}>합계 금액</th>
            <td colSpan={4} className="doc-right">
              <span className="muted small">금 {koreanAmount(total)}원정</span> <b>₩ {won(total)}</b>
            </td>
          </tr>
          {rejected && h?.rejectReason && (
            <tr>
              <th>반려 사유</th>
              <td colSpan={5} className="doc-left error">
                {h.rejectReason}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="doc-pledge">위 금액을 지출하고자 하오니 검토 후 승인하여 주시기 바랍니다.</p>
      <div className="doc-foot">
        <div className="doc-attach">
          <span className="small">※ 첨부: 영수증·카드 전표 사본(원본은 경영지원팀에 제출)</span>
          {props.attachments}
        </div>
        <div className="doc-sign-line">
          <span>
            {written.slice(0, 4)}년 {Number(written.slice(5, 7))}월 {Number(written.slice(8, 10))}일
          </span>
          <span>
            신청자 : <b>{applicant.userName}</b> <span className="seal">(인)</span>
          </span>
        </div>
      </div>
      <p className="doc-to">Mini Groupware 대표이사 귀중</p>
    </div>
  )
}
