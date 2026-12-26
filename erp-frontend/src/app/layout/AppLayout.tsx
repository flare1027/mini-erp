import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { logout, useMe } from '../../entities/auth/api'
import { useMyMenus } from '../../entities/menu/api'
import { useUnreadCount } from '../../entities/mail/api'
import { Icon } from '../../shared/ui/Icon'
import { menuIcon } from '../../shared/lib/menuIcon'
import { useUnreadNotes } from '../../entities/note/api'
import { NotificationBell } from './NotificationBell'

export function AppLayout() {
  const { data: me } = useMe()
  const { data: menus = [], error } = useMyMenus()
  const { data: unread = 0 } = useUnreadCount()
  const { data: unreadNotes = 0 } = useUnreadNotes()
  const [today] = useState(() =>
    new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date()),
  )

  return (
    <div className="layout">
      <div className="shell">
        <nav className="layout-sidebar">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <Icon name="logo" size={20} />
            </span>
            Groupware
          </Link>

          <div className="menu-scroll">
            <div className="menu-group-title">Menu</div>
            <NavLink to="/" end>
              <Icon name="home" /> 대시보드
            </NavLink>
            {error && <p className="error small">메뉴를 불러오지 못했습니다.</p>}
            {menus.map((group) => (
              <div key={group.menuId} className="menu-group">
                <div className="menu-group-title">{group.menuName}</div>
                {group.children.map((m) =>
                  m.path ? (
                    <NavLink key={m.menuId} to={m.path}>
                      <Icon name={menuIcon(m.path)} /> {m.menuName}
                    </NavLink>
                  ) : null,
                )}
              </div>
            ))}
          </div>

          {me && (
            <div className="user-card">
              <Link to="/mypage" className="avatar" title="내 정보">
                {me.userName.slice(0, 1)}
              </Link>
              <div className="user-card-text">
                <strong>
                  {me.userName} {me.positionName}
                </strong>
                <span>
                  {me.deptName ?? '부서 미배정'}
                  {me.roles.includes('ADMIN') && ' · 관리자'}
                </span>
              </div>
              <button type="button" className="icon-btn ghost" onClick={logout} title="로그아웃">
                <Icon name="logout" size={16} />
              </button>
            </div>
          )}
        </nav>

        <div className="layout-content">
          <header className="layout-header">
            <span className="header-date">{today}</span>
            <div className="header-right">
              <Link to="/schedules" className="icon-btn" title="일정">
                <Icon name="calendar" size={17} />
              </Link>
              <Link to="/notes" className="icon-btn" title="쪽지">
                <Icon name="chat" size={17} />
                {unreadNotes > 0 && <span className="count-dot">{unreadNotes}</span>}
              </Link>
              <Link to="/mail/inbox" className="icon-btn" title="받은 메일">
                <Icon name="mail" size={17} />
                {unread > 0 && <span className="count-dot">{unread}</span>}
              </Link>
              <NotificationBell />
            </div>
          </header>
          <main className="layout-main">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
