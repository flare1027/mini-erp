import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { LeaveBalance } from '../leave/api'
import type { PostListItem } from '../board/api'
import type { ScheduleItem } from '../schedule/api'

export interface LabelCount {
  label: string
  count: number
}

export interface MonthlyLeave {
  month: string
  days: number
  requestCount: number
}

export interface StatsSummary {
  employeesByDept: LabelCount[]
  employeesByPosition: LabelCount[]
  leaveByMonth: MonthlyLeave[]
  leaveByStatus: LabelCount[]
  projectsByStatus: LabelCount[]
  tasksByStatus: LabelCount[]
  postsByBoard: LabelCount[]
}

export interface Dashboard {
  myPendingLeaves: number
  approvalsWaiting: number
  unreadMails: number
  leaveBalance: LeaveBalance
  todaySchedules: ScheduleItem[]
  recentNotices: PostListItem[]
}

export function useStats(year: number) {
  return useQuery({ queryKey: ['stats', year], queryFn: () => api.get<StatsSummary>('/stats/summary', { year }) })
}

export function useDashboard() {
  return useQuery({ queryKey: ['dashboard'], queryFn: () => api.get<Dashboard>('/dashboard') })
}
