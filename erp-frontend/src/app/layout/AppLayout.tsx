import { Link, NavLink, Outlet } from 'react-router'
import { logout, useMe } from '../../entities/auth/api'
import { useMyMenus } from '../../entities/menu/api'
import { useUnreadCount } from '../../entities/mail/api'

export function AppLayout() {
  const { data: me } = useMe()
  const { data: menus = [], error } = useMyMenus()
  const { data: unread = 0 } = useUnreadCount()

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="brand">
          Mini Groupware
        </Link>
        <div className="header-right">
          <Link to="/mail/inbox" className="header-mail">
            ✉ 메일 {unread > 0 && <span className="count-dot">{unread}</span>}
          </Link>
          {me && (
            <span className="header-user">
              {me.deptName ?? '부서 미배정'} · <strong>{me.userName}</strong> {me.positionName}
              {me.roles.includes('ADMIN') && <span className="badge badge-info">관리자</span>}
            </span>
          )}
          <button type="button" className="btn-sm" onClick={logout}>
            로그아웃
          </button>
        </div>
      </header>
      <div className="layout-body">
        <nav className="layout-sidebar">
          <NavLink to="/" end>
            홈
          </NavLink>
          {error && <p className="error small">메뉴를 불러오지 못했습니다.</p>}
          {menus.map((group) => (
            <div key={group.menuId} className="menu-group">
              <div className="menu-group-title">{group.menuName}</div>
              {group.children.map((m) =>
                m.path ? (
                  <NavLink key={m.menuId} to={m.path}>
                    {m.menuName}
                  </NavLink>
                ) : null,
              )}
            </div>
          ))}
        </nav>
        <main className="layout-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
