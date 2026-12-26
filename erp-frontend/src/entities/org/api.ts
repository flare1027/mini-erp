import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/types'

export interface Dept {
  deptId: string
  parentId: string | null
  deptName: string
  depth: number
  memberCount: number
}

export interface Employee {
  userId: string
  userName: string
  deptId: string | null
  deptName: string | null
  positionCode: string | null
  positionName: string | null
  email: string | null
  phone: string | null
  hireDate: string | null
  status: string
  roles: string | null
  retireDate: string | null
}

export interface UserOption {
  userId: string
  userName: string
  deptName: string | null
  positionName: string | null
  email: string | null
}

export interface EmployeeSearch {
  keyword?: string
  deptId?: string
  page: number
  size?: number
}

export interface EmployeeUpdate {
  deptId: string
  positionCode: string
  phone: string
  hireDate: string | null
  status: string
  retireDate: string | null
  admin: boolean
}

export const orgKeys = {
  all: ['org'] as const,
  depts: () => [...orgKeys.all, 'depts'] as const,
  employees: (s: EmployeeSearch) => [...orgKeys.all, 'employees', s] as const,
  options: () => [...orgKeys.all, 'options'] as const,
}

export function useDepts() {
  return useQuery({ queryKey: orgKeys.depts(), queryFn: () => api.get<Dept[]>('/org/depts') })
}

export function useEmployees(search: EmployeeSearch) {
  return useQuery({
    queryKey: orgKeys.employees(search),
    queryFn: () => api.get<PageResponse<Employee>>('/employees', search),
    placeholderData: keepPreviousData,
  })
}

export function useUserOptions() {
  return useQuery({
    queryKey: orgKeys.options(),
    queryFn: () => api.get<UserOption[]>('/employees/options'),
    staleTime: 5 * 60 * 1000,
  })
}

export function useUpdateEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, body }: { userId: string; body: EmployeeUpdate }) =>
      api.put<void>(`/admin/employees/${userId}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: orgKeys.all }),
  })
}
