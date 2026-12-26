import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export interface Notification {
  notiId: number
  notiType: 'APPROVAL' | 'MAIL' | 'NOTE' | 'SCHEDULE'
  message: string
  link: string | null
  readYn: 'Y' | 'N'
  createdAt: string
}

const keys = { all: ['notification'] as const }

/** 웹소켓 없이 30초마다 새로 확인한다(새 라이브러리 추가 없이). */
export function useUnreadNotifications() {
  return useQuery({
    queryKey: [...keys.all, 'unread'],
    queryFn: () => api.get<number>('/notifications/unread-count'),
    refetchInterval: 30_000,
  })
}

export function useNotifications(enabled: boolean) {
  return useQuery({ queryKey: [...keys.all, 'list'], queryFn: () => api.get<Notification[]>('/notifications'), enabled })
}

function useNotiMutation<V>(fn: (v: V) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }) })
}

export const useReadNotification = () => useNotiMutation((id: number) => api.post<void>(`/notifications/${id}/read`))
export const useReadAllNotifications = () => useNotiMutation(() => api.post<void>('/notifications/read-all'))
