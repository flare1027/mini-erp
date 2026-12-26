import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export interface AttendanceItem {
  workDate: string
  checkIn: string
  checkOut: string | null
  workHours: number | null
  lateYn: 'Y' | 'N'
}

export interface MonthAttendance {
  records: AttendanceItem[]
  summary: { workDays: number; lateDays: number; totalHours: number; avgHours: number }
}

export interface TeamStatus {
  userId: string
  userName: string
  deptName: string | null
  positionName: string | null
  checkIn: string | null
  checkOut: string | null
  status: 'WORKING' | 'DONE' | 'LEAVE' | 'ABSENT'
}

export const attendanceKeys = {
  all: ['attendance'] as const,
  today: () => [...attendanceKeys.all, 'today'] as const,
  month: (month: string) => [...attendanceKeys.all, 'month', month] as const,
  team: () => [...attendanceKeys.all, 'team'] as const,
}

export function useTodayAttendance() {
  return useQuery({ queryKey: attendanceKeys.today(), queryFn: () => api.get<AttendanceItem | null>('/attendance/today') })
}

export function useMonthAttendance(month: string) {
  return useQuery({
    queryKey: attendanceKeys.month(month),
    queryFn: () => api.get<MonthAttendance>('/attendance/me', { month }),
  })
}

export function useTeamAttendance(enabled: boolean) {
  return useQuery({
    queryKey: attendanceKeys.team(),
    queryFn: () => api.get<TeamStatus[]>('/admin/attendance/today'),
    enabled,
  })
}

export function useCheck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (kind: 'in' | 'out') => api.post<AttendanceItem>(`/attendance/check-${kind}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: attendanceKeys.all })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
