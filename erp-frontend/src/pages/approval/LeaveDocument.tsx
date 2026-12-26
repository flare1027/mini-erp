import type { ReactNode } from 'react'
import { fmtDate, fmtDateTime } from '../../shared/lib/format'
import { countLeaveDays, isHalfDay } from './leaveRules'
import { DatePicker } from '../../shared/ui/DatePicker'

// 종이 휴가 신청서 양식을 그대로 옮긴 문서 화면. 작성(onChange 있음)과 조회에 같이 쓴다.

export interface Applicant {
  userId: string
  userName: string
  deptName: string | null
  parentDeptName: string | null
  positionName: string | null
  hireDate: string | null
}

export interface LeaveValues {
  leaveType: string
  startDate: string
  endDate: string
  reason: string
  remark: string
}

export interface ApprovalInfo {
  status: string
  statusName: string | null
  approverName: string | null
  processedAt: string | null
  rejectReason: string | null
  createdAt: string
}

const TYPE_ROWS = [
  [
    ['ANNUAL', '연차'],
    ['HALF_AM', '오전반차'],
    ['HALF_PM', '오후반차'],
  ],
  [
    ['FAMILY', '경조'],
    ['OFFICIAL', '공가'],
    ['SICK', '병가'],
    ['ETC', '기타'],
  ],
] as const

const HOURS: Record<string, [string, string]> = {
  HALF_AM: ['09:00', '13:00'],
  HALF_PM: ['14:00', '18:00'],
}

function DateParts({ value }: { value: string }) {
  if (!value) return <span className="doc-blank">20 &nbsp; 년 &nbsp; 월 &nbsp; 일</span>
  const [y, m, d] = value.split('-')
  return (
    <span>
      {y}년 {Number(m)}월 {Number(d)}일
    </span>
  )
}

interface Props {
  applicant: Applicant
  values: LeaveValues
  onChange?: (values: LeaveValues) => void
  approval?: ApprovalInfo
  writtenDate: string
  /** ※ 첨부 줄 아래에 들어갈 첨부파일 칸(작성: 업로드 박스, 조회: 파일 목록) */
  attachments?: ReactNode
}

export function LeaveDocument({ applicant, values, onChange, approval, writtenDate, attachments }: Props) {
  const editable = Boolean(onChange)
  const half = isHalfDay(values.leaveType)
  const [from, to] = HOURS[values.leaveType] ?? ['09:00', '18:00']
  const days = countLeaveDays(values.leaveType, values.startDate, half ? values.startDate : values.endDate)
  const set = (patch: Partial<LeaveValues>) => onChange?.({ ...values, ...patch })
  const approved = approval?.status === 'APPROVED'
  const rejected = approval?.status === 'REJECTED'

  return (
    <div className="leave-doc">
      <div className="doc-top">
        <h2 className="doc-title">휴 가 신 청 서</h2>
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
                  <span className={rejected ? 'stamp stamp-reject' : 'stamp'}>
                    {rejected ? '반려' : approval?.approverName}
                  </span>
                ) : (
                  <span className="doc-blank small">{approval?.statusName ?? '대기'}</span>
                )}
              </td>
            </tr>
            <tr>
              <td className="small">{fmtDate(writtenDate)}</td>
              <td className="small">{approval?.processedAt ? fmtDate(approval.processedAt) : '-'}</td>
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
              신청대상자
            </th>
          </tr>
          <tr>
            <th>소속</th>
            <td>{applicant.parentDeptName ?? '-'}</td>
            <th>부서명</th>
            <td>{applicant.deptName ?? '-'}</td>
            <th>성명</th>
            <td>{applicant.userName}</td>
          </tr>
          <tr>
            <th>직급</th>
            <td>{applicant.positionName ?? '-'}</td>
            <th>사번</th>
            <td>{applicant.userId}</td>
            <th>입사일자</th>
            <td>{applicant.hireDate ? fmtDate(applicant.hireDate) : '-'}</td>
          </tr>
          <tr>
            <th colSpan={6} className="doc-section">
              신청내역
            </th>
          </tr>
          {TYPE_ROWS.map((row, i) => (
            <tr key={i}>
              {i === 0 && <th rowSpan={2}>휴가 구분</th>}
              <td colSpan={5} className="doc-types">
                {row.map(([code, label]) => {
                  const checked = values.leaveType === code
                  return editable ? (
                    <button
                      key={code}
                      type="button"
                      className={checked ? 'doc-check checked' : 'doc-check'}
                      onClick={() => set({ leaveType: code })}
                    >
                      {label} ( <b>{checked ? '✓' : '\u00a0\u00a0'}</b> )
                    </button>
                  ) : (
                    <span key={code} className={checked ? 'doc-check checked' : 'doc-check'}>
                      {label} ( <b>{checked ? '✓' : '\u00a0\u00a0'}</b> )
                    </span>
                  )
                })}
              </td>
            </tr>
          ))}
          <tr>
            <th rowSpan={2}>휴가 기간</th>
            <td colSpan={4} className="doc-period">
              {editable ? (
                <DatePicker
                  value={values.startDate}
                  required
                  aria-label="휴가 시작일"
                  onChange={(startDate) => set({ startDate, endDate: values.endDate < startDate ? startDate : values.endDate })}
                />
              ) : (
                <DateParts value={values.startDate} />
              )}
              <span className="doc-time">
                {from} 부터
              </span>
            </td>
            <td rowSpan={2} className="doc-days">
              ( <b>{days}</b> 일간 )
            </td>
          </tr>
          <tr>
            <td colSpan={4} className="doc-period">
              {half ? (
                <DateParts value={values.startDate} />
              ) : editable ? (
                <DatePicker
                  value={values.endDate}
                  min={values.startDate}
                  required
                  aria-label="휴가 종료일"
                  onChange={(endDate) => set({ endDate })}
                />
              ) : (
                <DateParts value={values.endDate} />
              )}
              <span className="doc-time">
                {to} 까지
              </span>
            </td>
          </tr>
          <tr>
            <th className="doc-tall">휴가 사유</th>
            <td colSpan={5}>
              {editable ? (
                <textarea
                  value={values.reason}
                  maxLength={500}
                  placeholder="휴가 사유를 입력하세요."
                  onChange={(e) => set({ reason: e.target.value })}
                  required
                />
              ) : (
                <div className="doc-text">{values.reason}</div>
              )}
            </td>
          </tr>
          <tr>
            <th>비고</th>
            <td colSpan={5}>
              {editable ? (
                <textarea
                  className="short"
                  value={values.remark}
                  maxLength={500}
                  placeholder="비상 연락처, 업무 인수자, 증빙서류 등"
                  onChange={(e) => set({ remark: e.target.value })}
                />
              ) : (
                <div className="doc-text short">
                  {values.remark}
                  {rejected && approval?.rejectReason && <div className="error">반려 사유: {approval.rejectReason}</div>}
                </div>
              )}
            </td>
          </tr>
        </tbody>
      </table>

      <p className="doc-pledge">상기와 같이 휴가를 신청하오니 검토 후 승인하여 주시기 바랍니다.</p>
      <div className="doc-foot">
        <div className="doc-attach">
          <span className="small">※ 첨부: 휴가 증빙 제출서류(경조·병가 등 해당 시)</span>
          {attachments}
        </div>
        <div className="doc-sign-line">
          <DateParts value={writtenDate.slice(0, 10)} />
          <span>
            신청자 : <b>{applicant.userName}</b> <span className="seal">(인)</span>
          </span>
        </div>
      </div>
      <p className="doc-to">Mini Groupware 대표이사 귀중</p>
      {approval && <p className="muted small doc-meta">문서 작성 {fmtDateTime(approval.createdAt)}</p>}
    </div>
  )
}
