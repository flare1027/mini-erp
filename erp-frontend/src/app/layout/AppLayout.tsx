import { NavLink, Outlet } from 'react-router'

// TODO(0주차 10일차): 권한별 메뉴 API(/api/menus/me) 응답으로 교체한다.
const MENUS = [
  { path: '/', label: '홈' },
  { path: '/system/codes', label: '공통코드' },
]

export function AppLayout() {
  return (
    <div className="layout">
      <header className="layout-header">Mini ERP</header>
      <div className="layout-body">
        <nav className="layout-sidebar">
          {MENUS.map((m) => (
            <NavLink key={m.path} to={m.path} end>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <main className="layout-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
