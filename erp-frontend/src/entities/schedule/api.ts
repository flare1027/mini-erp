import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export interface ScheduleItem {
  scheduleId: number
  scope: 'PERSONAL' | 'COMPANY'
  title: string
  memo: string | null
  startAt: string
  endAt: string
  ownerId: string
  ownerName: string
  projectId: number | null
  projectName: string | null
  attendees: { userId: string; userName: string }[]
}

export interface ScheduleInput {
  scope: 'PERSONAL' | 'COMPANY'
  title: string
  memo: string
  startAt: string
  endAt: string
  projectId: number | null
  attendeeIds: string[]
}

export const scheduleKeys = {
  all: ['schedule'] as const,
  month: (month: string) => [...scheduleKeys.all, month] as const,
}

export function useMonthSchedules(month: string) {
  return useQuery({
    queryKey: scheduleKeys.month(month),
    queryFn: () => api.get<ScheduleItem[]>('/schedules', { month }),
  })
}

export function useSaveSchedule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: ScheduleInput }) =>
      id ? api.put<void>(`/schedules/${id}`, body) : api.post<void>('/schedules', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: scheduleKeys.all })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteSchedule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/schedules/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: scheduleKeys.all })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
