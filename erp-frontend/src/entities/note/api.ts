import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/types'

export interface Note {
  noteId: number
  senderId: string
  senderName: string
  receiverId: string
  receiverName: string
  content: string
  readAt: string | null
  createdAt: string
}

export const noteKeys = {
  all: ['note'] as const,
  box: (box: string, page: number) => [...noteKeys.all, box, page] as const,
  unread: () => [...noteKeys.all, 'unread'] as const,
}

export function useNotes(box: 'inbox' | 'sent', page: number) {
  return useQuery({
    queryKey: noteKeys.box(box, page),
    queryFn: () => api.get<PageResponse<Note>>(`/notes/${box}`, { page }),
    placeholderData: keepPreviousData,
  })
}

export function useUnreadNotes() {
  return useQuery({
    queryKey: noteKeys.unread(),
    queryFn: () => api.get<number>('/notes/unread-count'),
    refetchInterval: 30_000,
  })
}

function useNoteMutation<V>(fn: (v: V) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: noteKeys.all })
      qc.invalidateQueries({ queryKey: ['notification'] })
    },
  })
}

export const useSendNote = () =>
  useNoteMutation((body: { receiverIds: string[]; content: string }) => api.post<void>('/notes', body))
export const useReadNote = () => useNoteMutation((id: number) => api.post<void>(`/notes/${id}/read`))
export const useDeleteNote = () => useNoteMutation((id: number) => api.delete<void>(`/notes/${id}`))
