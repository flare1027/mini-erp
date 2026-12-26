import { useQuery } from '@tanstack/react-query'
import { api, tokenStorage } from '../../shared/api/client'

export interface Me {
  userId: string
  userName: string
  email: string | null
  deptName: string | null
  positionName: string | null
  parentDeptName: string | null
  hireDate: string | null
  roles: string[]
}

interface LoginResponse {
  accessToken: string
  userId: string
  userName: string
  roles: string[]
}

export interface SignupInput {
  userId: string
  password: string
  userName: string
  email: string
}

export const authKeys = { me: ['auth', 'me'] as const }

export async function login(userId: string, password: string) {
  const res = await api.post<LoginResponse>('/auth/login', { userId, password })
  tokenStorage.set(res.accessToken)
  return res
}

export function signup(input: SignupInput) {
  return api.post<{ userId: string; userName: string }>('/auth/signup', input)
}

export function logout() {
  tokenStorage.clear()
  window.location.assign('/login')
}

export function useMe() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: () => api.get<Me>('/auth/me'),
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(tokenStorage.get()),
  })
}

export function useIsAdmin() {
  const { data } = useMe()
  return Boolean(data?.roles.includes('ADMIN'))
}
