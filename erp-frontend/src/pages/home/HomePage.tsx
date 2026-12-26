import { Link } from 'react-router'
import { useIsAdmin, useMe } from '../../entities/auth/api'
import { useDashboard } from '../../entities/stats/api'
import { fmtDate, fmtTime } from '../../shared/lib/format'

export function HomePage() {
  const { data: me } = useMe()
  const isAdmin = useIsAdmin()
  const { data, error, isPending } = useDashboard()

  return (
    <section>
      <h1>{me ? `${me.userName}님, 안녕하세요` : '대시보드'}</h1>
      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <>
          <div className="stat-cards">
            <Link to="/approval/leaves" className="stat-card">
              <span className="stat-label">남은 연차</span>
              <strong>{data.leaveBalance.remaining}일</strong>
              <span className="muted small">
                사용 {data.leaveBalance.used} · 대기 {data.leaveBalance.pending} / {data.leaveBalance.granted}
              </span>
            </Link>
            <Link to="/approval/leaves" className="stat-card">
              <span className="stat-label">내 결재 대기</span>
              <strong>{data.myPendingLeaves}건</strong>
            </Link>
            {isAdmin && (
              <Link to="/approval/inbox" className="stat-card highlight">
                <span className="stat-label">결재할 문서</span>
                <strong>{data.approvalsWaiting}건</strong>
              </Link>
            )}
            <Link to="/mail/inbox" className="stat-card">
              <span className="stat-label">안 읽은 메일</span>
              <strong>{data.unreadMails}통</strong>
            </Link>
          </div>

          <div className="two-col">
            <div className="panel">
              <div className="panel-header">
                <strong>오늘 일정</strong>
                <Link to="/schedules" className="small">
                  전체 보기
                </Link>
              </div>
              {data.todaySchedules.length === 0 ? (
                <p className="empty">오늘 일정이 없습니다.</p>
              ) : (
                <ul className="simple-list">
                  {data.todaySchedules.map((s) => (
                    <li key={s.scheduleId}>
                      <span className={`chip chip-${s.scope.toLowerCase()}`}>{s.scope === 'COMPANY' ? '회사' : '개인'}</span>
                      <span className="muted">
                        {fmtTime(s.startAt)}~{fmtTime(s.endAt)}
                      </span>{' '}
                      {s.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="panel">
              <div className="panel-header">
                <strong>최근 공지사항</strong>
                <Link to="/board/NOTICE" className="small">
                  더 보기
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
        </>
      )}
    </section>
  )
}
