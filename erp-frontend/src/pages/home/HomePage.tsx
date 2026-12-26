import { Link } from 'react-router'
import { useIsAdmin, useMe } from '../../entities/auth/api'
import { useDashboard } from '../../entities/stats/api'
import { useCheck } from '../../entities/attendance/api'
import { fmtDate, fmtTime } from '../../shared/lib/format'
import { Icon } from '../../shared/ui/Icon'

export function HomePage() {
  const { data: me } = useMe()
  const isAdmin = useIsAdmin()
  const { data, error, isPending } = useDashboard()
  const check = useCheck()

  return (
    <section>
      <h1>대시보드</h1>
      {me && <p className="page-sub">{me.userName}님, 오늘도 좋은 하루 보내세요.</p>}
      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <>
          <div className="dash-attend">
            <div className="dash-attend-info">
              <Icon name="clock" size={18} />
              {!data.todayAttendance && <span>아직 출근 전이에요.</span>}
              {data.todayAttendance && !data.todayAttendance.checkOut && (
                <span>
                  <b>{fmtTime(data.todayAttendance.checkIn)}</b> 출근 · 근무 중
                  {data.todayAttendance.lateYn === 'Y' && <span className="pill pill-peach">지각</span>}
                </span>
              )}
              {data.todayAttendance?.checkOut && (
                <span>
                  <b>{fmtTime(data.todayAttendance.checkIn)}</b> ~ <b>{fmtTime(data.todayAttendance.checkOut)}</b> · {data.todayAttendance.workHours}시간 근무
                </span>
              )}
            </div>
            <div className="actions">
              {!data.todayAttendance && (
                <button type="button" className="attend-btn in" disabled={check.isPending} onClick={() => check.mutate('in')}>
                  출근하기
                </button>
              )}
              {data.todayAttendance && !data.todayAttendance.checkOut && (
                <button
                  type="button"
                  className="attend-btn out"
                  disabled={check.isPending}
                  onClick={() => confirm('퇴근할까요?') && check.mutate('out')}
                >
                  퇴근하기
                </button>
              )}
              <Link to="/attendance" className="see-all">
                근태 보기 <Icon name="arrow" size={13} />
              </Link>
            </div>
          </div>
          {check.error && <p className="error">{check.error.message}</p>}

          <div className="stat-cards">
            <Link to="/approval/leaves" className="stat-card">
              <span className="stat-label">
                <Icon name="sun" size={15} /> 남은 연차
              </span>
              <strong>{data.leaveBalance.remaining}일</strong>
              <span className="stat-foot">
                <span className="pill pill-green">사용 {data.leaveBalance.used}일</span> 총 {data.leaveBalance.granted}일 중
              </span>
            </Link>
            <Link to="/approval/leaves" className="stat-card">
              <span className="stat-label">
                <Icon name="clock" size={15} /> 내 결재 대기
              </span>
              <strong>{data.myPendingLeaves}건</strong>
              <span className="stat-foot">
                <span className="pill pill-blue">대기 {data.leaveBalance.pending}일</span> 승인 전 휴가
              </span>
            </Link>
            {isAdmin && (
              <Link to="/approval/inbox" className="stat-card" data-kind="leave">
                <span className="stat-label">
                  <Icon name="approval" size={15} /> 결재할 문서
                </span>
                <strong>{data.approvalsWaiting}건</strong>
                <span className="stat-foot">
                  <span className={`pill ${data.approvalsWaiting > 0 ? 'pill-peach' : 'pill-green'}`}>
                    {data.approvalsWaiting > 0 ? '처리 필요' : '완료'}
                  </span>{' '}
                  결재함
                </span>
              </Link>
            )}
            <Link to="/mail/inbox" className="stat-card">
              <span className="stat-label">
                <Icon name="mail" size={15} /> 안 읽은 메일
              </span>
              <strong>{data.unreadMails}통</strong>
              <span className="stat-foot">
                <span className={`pill ${data.unreadMails > 0 ? 'pill-peach' : 'pill-green'}`}>
                  {data.unreadMails > 0 ? '새 메일' : '모두 읽음'}
                </span>{' '}
                받은 메일함
              </span>
            </Link>
            <Link to="/todos" className="stat-card">
              <span className="stat-label">
                <Icon name="check" size={15} /> 남은 할 일
              </span>
              <strong>{data.openTodos}개</strong>
              <span className="stat-foot">
                <span className={`pill ${data.openTodos > 0 ? 'pill-blue' : 'pill-green'}`}>{data.openTodos > 0 ? '진행 중' : '모두 완료'}</span> 할 일 목록
              </span>
            </Link>
            <Link to="/notes" className="stat-card">
              <span className="stat-label">
                <Icon name="chat" size={15} /> 안 읽은 쪽지
              </span>
              <strong>{data.unreadNotes}개</strong>
              <span className="stat-foot">
                <span className={`pill ${data.unreadNotes > 0 ? 'pill-peach' : 'pill-green'}`}>{data.unreadNotes > 0 ? '새 쪽지' : '모두 읽음'}</span> 쪽지함
              </span>
            </Link>
            {isAdmin && (
              <Link to="/approval/inbox" className="stat-card">
                <span className="stat-label">
                  <Icon name="receipt" size={15} /> 지출 결재 대기
                </span>
                <strong>{data.expenseApprovalsWaiting}건</strong>
                <span className="stat-foot">
                  <span className={`pill ${data.expenseApprovalsWaiting > 0 ? 'pill-peach' : 'pill-green'}`}>
                    {data.expenseApprovalsWaiting > 0 ? '처리 필요' : '완료'}
                  </span>{' '}
                  지출결의서
                </span>
              </Link>
            )}
          </div>

          <div className="two-col">
            <div className="panel">
              <div className="panel-header">
                <strong>오늘 일정</strong>
                <Link to="/schedules" className="see-all">
                  전체 보기 <Icon name="arrow" size={13} />
                </Link>
              </div>
              {data.todaySchedules.length === 0 ? (
                <p className="empty">오늘 일정이 없습니다.</p>
              ) : (
                <ul className="schedule-cards">
                  {data.todaySchedules.map((s) => (
                    <li key={s.scheduleId}>
                      <div className="schedule-card-top">
                        <span className={`chip chip-${s.scope.toLowerCase()}`}>{s.scope === 'COMPANY' ? '회사 일정' : '개인 일정'}</span>
                        <span className="schedule-time">
                          <Icon name="clock" size={13} /> {fmtTime(s.startAt)}~{fmtTime(s.endAt)}
                        </span>
                      </div>
                      <strong>{s.title}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="panel">
              <div className="panel-header">
                <strong>최근 공지사항</strong>
                <Link to="/board/NOTICE" className="see-all">
                  더 보기 <Icon name="arrow" size={13} />
                </Link>
              </div>
              {data.recentNotices.length === 0 ? (
                <p className="empty">공지사항이 없습니다.</p>
              ) : (
                <ul className="simple-list">
                  {data.recentNotices.map((p) => (
                    <li key={p.postId}>
                      {p.pinnedYn === 'Y' && <span className="chip chip-company">고정</span>}
                      <Link to={`/board/NOTICE/${p.postId}`}>{p.title}</Link>
                      <span className="muted small right">{fmtDate(p.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="panel">
            <div className="panel-header">
              <strong>다가오는 회의실 예약</strong>
              <Link to="/rooms" className="see-all">
                예약하기 <Icon name="arrow" size={13} />
              </Link>
            </div>
            {data.myReservations.length === 0 ? (
              <p className="empty">예정된 회의가 없습니다.</p>
            ) : (
              <ul className="schedule-cards horizontal">
                {data.myReservations.map((r) => (
                  <li key={r.reservationId}>
                    <div className="schedule-card-top">
                      <span className="chip chip-personal">{r.roomName}</span>
                      <span className="schedule-time">
                        <Icon name="clock" size={13} /> {r.startAt.slice(5, 10).replace('-', '/')} {fmtTime(r.startAt)}~{fmtTime(r.endAt)}
                      </span>
                    </div>
                    <strong>{r.title}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  )
}
