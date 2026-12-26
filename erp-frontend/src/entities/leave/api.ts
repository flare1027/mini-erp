import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/types'

export interface LeaveItem {
  requestId: number
  userId: string
  userName: string
  deptName: string | null
  leaveType: string
  leaveTypeName: string | null
  startDate: string
  endDate: string
  days: number
  reason: string | null
  status: string
  statusName: string | null
  approverId: string | null
  approverName: string | null
  processedAt: string | null
  rejectReason: string | null
  createdAt: string
  remark: string | null
  positionName: string | null
  hireDate: string | null
  parentDeptName: string | null
}

export interface LeaveBalance {
  granted: number
  used: number
  pending: number
  remaining: number
}

export interface LeaveInput {
  leaveType: string
  startDate: string
  endDate: string
  reason: string
  remark: string
  attachmentIds?: number[]
}

export const leaveKeys = {
  all: ['leave'] as const,
  mine: (status: string, page: number) => [...leaveKeys.all, 'mine', status, page] as const,
  balance: () => [...leaveKeys.all, 'balance'] as const,
  pending: (status: string, page: number) => [...leaveKeys.all, 'pending', status, page] as const,
}

export function useMyLeaves(status: string, page: number) {
  return useQuery({
    queryKey: leaveKeys.mine(status, page),
    queryFn: () => api.get<PageResponse<LeaveItem>>('/leave-requests/me', { status: status || undefined, page }),
    placeholderData: keepPreviousData,
  })
}

export function useLeaveBalance() {
  return useQuery({ queryKey: leaveKeys.balance(), queryFn: () => api.get<LeaveBalance>('/leave-requests/me/balance') })
}

export function useApprovalInbox(status: string, page: number) {
  return useQuery({
    queryKey: leaveKeys.pending(status, page),
    queryFn: () => api.get<PageResponse<LeaveItem>>('/leave-requests/pending', { status, page }),
    placeholderData: keepPreviousData,
  })
}

/** 결재 상태가 바뀌면 대시보드 숫자도 바뀌므로 함께 무효화한다. */
function useLeaveMutation<V>(fn: (v: V) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: leaveKeys.all })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useRequestLeave = () => useLeaveMutation((body: LeaveInput) => api.post<void>('/leave-requests', body))
export const useCancelLeave = () => useLeaveMutation((id: number) => api.post<void>(`/leave-requests/${id}/cancel`))
export const useApproveLeave = () => useLeaveMutation((id: number) => api.post<void>(`/leave-requests/${id}/approve`))
export const useRejectLeave = () =>
  useLeaveMutation(({ id, reason }: { id: number; reason: string }) =>
    api.post<void>(`/leave-requests/${id}/reject`, { reason }),
  )
