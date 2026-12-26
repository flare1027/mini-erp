import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export type Priority = 'HIGH' | 'NORMAL' | 'LOW'

export interface Todo {
  todoId: number
  title: string
  dueDate: string | null
  priority: Priority
  doneYn: 'Y' | 'N'
  doneAt: string | null
  createdAt: string
}

export interface TodoInput {
  title: string
  dueDate: string | null
  priority: Priority
}

export const todoKeys = { all: ['todo'] as const, list: (filter: string) => ['todo', filter] as const }

export function useTodos(filter: string) {
  return useQuery({ queryKey: todoKeys.list(filter), queryFn: () => api.get<Todo[]>('/todos', { filter }) })
}

function useTodoMutation<V>(fn: (v: V) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: todoKeys.all })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useSaveTodo = () =>
  useTodoMutation(({ id, body }: { id?: number; body: TodoInput }) =>
    id ? api.put<void>(`/todos/${id}`, body) : api.post<void>('/todos', body),
  )
export const useToggleTodo = () => useTodoMutation((id: number) => api.patch<void>(`/todos/${id}/toggle`))
export const useDeleteTodo = () => useTodoMutation((id: number) => api.delete<void>(`/todos/${id}`))
