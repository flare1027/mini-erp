import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export interface Code {
  groupCode: string
  code: string
  codeName: string
  sortOrder: number
}

export const codeKeys = {
  all: ['codes'] as const,
  group: (groupCode: string) => [...codeKeys.all, groupCode] as const,
}

export function useCodes(groupCode: string) {
  return useQuery({
    queryKey: codeKeys.group(groupCode),
    queryFn: () => api.get<Code[]>(`/codes/${groupCode}`),
    staleTime: 10 * 60 * 1000,
  })
}
