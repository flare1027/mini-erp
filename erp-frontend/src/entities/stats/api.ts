import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { LeaveBalance } from '../leave/api'
import type { PostListItem } from '../board/api'
import type { ScheduleItem } from '../schedule/api'
import type { AttendanceItem } from '../attendance/api'
import type { Reservation } from '../room/api'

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
  from: string
  to: string
  hrByYear: YearlyHr[]
  attendance: { records: number; lateCount: number; avgHours: number }
}

export interface YearlyHr {
  year: number
  hires: number
  retires: number
  headcountStart: number
  headcountEnd: number
  hireRate: number
  retireRate: number
}

export interface Dashboard {
  myPendingLeaves: number
  approvalsWaiting: number
  unreadMails: number
  leaveBalance: LeaveBalance
  todaySchedules: ScheduleItem[]
  recentNotices: PostListItem[]
  todayAttendance: AttendanceItem | null
  openTodos: number
  unreadNotes: number
  expenseApprovalsWaiting: number
  myReservations: Reservation[]
}

export function useStats(from: string, to: string) {
  return useQuery({
    queryKey: ['stats', from, to],
    queryFn: () => api.get<StatsSummary>('/stats/summary', { from, to }),
    placeholderData: keepPreviousData,
  })
}

export function useDashboard() {
  return useQuery({ queryKey: ['dashboard'], queryFn: () => api.get<Dashboard>('/dashboard') })
}
