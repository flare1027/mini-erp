import { Navigate, Outlet, useLocation } from 'react-router'
import { tokenStorage } from '../../shared/api/client'

/** 토큰이 없으면 로그인으로 보낸다. 토큰 만료는 API 401에서 client.ts가 처리한다. */
export function RequireAuth() {
  const location = useLocation()
  if (!tokenStorage.get()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
