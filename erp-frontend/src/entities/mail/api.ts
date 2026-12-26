import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/types'

export type MailBox = 'inbox' | 'sent'

export interface MailListItem {
  mailId: number
  subject: string
  senderId: string
  senderName: string
  receivers: string | null
  sentAt: string
  readAt: string | null
  preview: string | null
  attachmentCount: number
}

export interface MailDetail {
  mailId: number
  subject: string
  content: string
  senderId: string
  senderName: string
  receivers: string
  sentAt: string
}

export interface MailInput {
  receiverIds: string[]
  subject: string
  content: string
  attachmentIds?: number[]
}

export const mailKeys = {
  all: ['mail'] as const,
  list: (box: MailBox, keyword: string, page: number) => [...mailKeys.all, box, keyword, page] as const,
  detail: (id: number) => [...mailKeys.all, 'detail', id] as const,
  unread: () => [...mailKeys.all, 'unread'] as const,
}

export function useMails(box: MailBox, keyword: string, page: number) {
  return useQuery({
    queryKey: mailKeys.list(box, keyword, page),
    queryFn: () => api.get<PageResponse<MailListItem>>(`/mails/${box}`, { keyword, page }),
    placeholderData: keepPreviousData,
  })
}

export function useMail(id: number) {
  const qc = useQueryClient()
  return useQuery({
    queryKey: mailKeys.detail(id),
    queryFn: async () => {
      const mail = await api.get<MailDetail>(`/mails/${id}`)
      // 읽음 처리됐으므로 목록의 읽음 표시와 안 읽은 수를 갱신한다.
      qc.invalidateQueries({ queryKey: mailKeys.all, refetchType: 'none' })
      qc.invalidateQueries({ queryKey: mailKeys.unread() })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      return mail
    },
  })
}

export function useUnreadCount() {
  return useQuery({
    queryKey: mailKeys.unread(),
    queryFn: () => api.get<number>('/mails/unread-count'),
    refetchInterval: 60_000,
  })
}

export function useSendMail() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: MailInput) => api.post<number>('/mails', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: mailKeys.all }),
  })
}

export function useDeleteMail() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/mails/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: mailKeys.all }),
  })
}
