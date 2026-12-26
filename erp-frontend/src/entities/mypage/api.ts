import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export interface MyProfile {
  userId: string
  userName: string
  email: string | null
  phone: string | null
  deptName: string | null
  parentDeptName: string | null
  positionName: string | null
  hireDate: string | null
  createdAt: string
  lastLoginAt: string | null
}

export interface MyActivity {
  postCount: number
  mailSent: number
  mailReceived: number
  leaveDaysUsed: number
  attendanceDaysThisMonth: number
  lateDaysThisMonth: number
  openTodos: number
  upcomingReservations: number
  expenseRequested: number
}

export function useMyProfile() {
  return useQuery({ queryKey: ['mypage', 'profile'], queryFn: () => api.get<MyProfile>('/mypage') })
}

export function useMyActivity() {
  return useQuery({ queryKey: ['mypage', 'activity'], queryFn: () => api.get<MyActivity>('/mypage/activity') })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { userName: string; email: string; phone: string }) => api.put<void>('/mypage/profile', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mypage'] })
      qc.invalidateQueries({ queryKey: ['auth'] })
      qc.invalidateQueries({ queryKey: ['org'] })
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) => api.put<void>('/mypage/password', body),
  })
}
