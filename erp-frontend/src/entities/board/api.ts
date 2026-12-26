import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/types'

export type BoardCode = 'NOTICE' | 'FREE'

export const BOARD_NAMES: Record<BoardCode, string> = { NOTICE: '공지사항', FREE: '자유게시판' }

export function isBoardCode(v: string | undefined): v is BoardCode {
  return v === 'NOTICE' || v === 'FREE'
}

export interface PostListItem {
  postId: number
  boardCode: BoardCode
  title: string
  pinnedYn: 'Y' | 'N'
  viewCount: number
  writerId: string
  writerName: string
  createdAt: string
}

export interface PostDetail extends PostListItem {
  content: string
  updatedAt: string | null
}

export interface PostInput {
  title: string
  content: string
  pinned: boolean
}

export const boardKeys = {
  all: ['board'] as const,
  list: (board: BoardCode, keyword: string, page: number) => [...boardKeys.all, board, 'list', keyword, page] as const,
  detail: (board: BoardCode, id: number) => [...boardKeys.all, board, 'detail', id] as const,
}

export function usePosts(board: BoardCode, keyword: string, page: number) {
  return useQuery({
    queryKey: boardKeys.list(board, keyword, page),
    queryFn: () => api.get<PageResponse<PostListItem>>(`/boards/${board}/posts`, { keyword, page }),
    placeholderData: keepPreviousData,
  })
}

export function usePost(board: BoardCode, id: number) {
  return useQuery({
    queryKey: boardKeys.detail(board, id),
    queryFn: () => api.get<PostDetail>(`/boards/${board}/posts/${id}`),
  })
}

export function useSavePost(board: BoardCode) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: PostInput }) =>
      id ? api.put<void>(`/boards/${board}/posts/${id}`, body).then(() => id) : api.post<number>(`/boards/${board}/posts`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: boardKeys.all }),
  })
}

export function useDeletePost(board: BoardCode) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/boards/${board}/posts/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: boardKeys.all }),
  })
}
