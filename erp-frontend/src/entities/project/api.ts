import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/types'

export interface Project {
  projectId: number
  projectName: string
  description: string | null
  startDate: string
  endDate: string
  status: string
  statusName: string | null
  managerId: string
  managerName: string
  taskCount: number
  doneCount: number
}

export interface ProjectInput {
  projectName: string
  description: string
  startDate: string
  endDate: string
  status: string
  managerId: string
}

export interface Task {
  taskId: number
  projectId: number
  title: string
  assigneeId: string | null
  assigneeName: string | null
  status: 'TODO' | 'DOING' | 'DONE'
  dueDate: string | null
}

export interface TaskInput {
  title: string
  assigneeId: string
  dueDate: string | null
}

export const projectKeys = {
  all: ['project'] as const,
  list: (status: string, page: number) => [...projectKeys.all, 'list', status, page] as const,
  detail: (id: number) => [...projectKeys.all, 'detail', id] as const,
  tasks: (id: number) => [...projectKeys.all, 'tasks', id] as const,
}

export function useProjects(status: string, page: number) {
  return useQuery({
    queryKey: projectKeys.list(status, page),
    queryFn: () => api.get<PageResponse<Project>>('/projects', { status: status || undefined, page }),
    placeholderData: keepPreviousData,
  })
}

/** 프로젝트 이름 검색(일정에 연결할 때). 한 글자부터 최대 8건. */
export function useProjectSearch(keyword: string) {
  return useQuery({
    queryKey: [...projectKeys.all, 'search', keyword] as const,
    queryFn: () => api.get<PageResponse<Project>>('/projects', { keyword, size: 8 }),
    enabled: keyword.length > 0,
    placeholderData: keepPreviousData,
  })
}

export function useProject(id: number) {
  return useQuery({ queryKey: projectKeys.detail(id), queryFn: () => api.get<Project>(`/projects/${id}`) })
}

export function useTasks(id: number) {
  return useQuery({ queryKey: projectKeys.tasks(id), queryFn: () => api.get<Task[]>(`/projects/${id}/tasks`) })
}

function useProjectMutation<V>(fn: (v: V) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all }) })
}

export const useSaveProject = () =>
  useProjectMutation(({ id, body }: { id?: number; body: ProjectInput }) =>
    id ? api.put<void>(`/projects/${id}`, body) : api.post<void>('/projects', body),
  )
export const useAddTask = () =>
  useProjectMutation(({ projectId, body }: { projectId: number; body: TaskInput }) =>
    api.post<void>(`/projects/${projectId}/tasks`, body),
  )
export const useChangeTaskStatus = () =>
  useProjectMutation(({ taskId, status }: { taskId: number; status: string }) =>
    api.patch<void>(`/tasks/${taskId}/status`, { status }),
  )
export const useDeleteTask = () => useProjectMutation((taskId: number) => api.delete<void>(`/tasks/${taskId}`))
