import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { PageResponse } from '../../shared/api/types'

export interface ExpenseListItem {
  requestId: number
  userId: string
  userName: string
  deptName: string | null
  title: string
  expenseDate: string
  payMethod: string
  payMethodName: string | null
  totalAmount: number
  status: string
  statusName: string | null
  approverName: string | null
  processedAt: string | null
  rejectReason: string | null
  createdAt: string
}

export interface ExpenseHeader extends ExpenseListItem {
  purpose: string | null
  positionName: string | null
  parentDeptName: string | null
  hireDate: string | null
}

export interface ExpenseLine {
  lineNo: number
  category: string
  categoryName: string | null
  description: string
  amount: number
}

export interface ExpenseDetail {
  header: ExpenseHeader
  items: ExpenseLine[]
}

export interface ExpenseLineInput {
  category: string
  description: string
  amount: number
}

export interface ExpenseInput {
  title: string
  expenseDate: string
  payMethod: string
  purpose: string
  items: ExpenseLineInput[]
  attachmentIds?: number[]
}

export const expenseKeys = {
  all: ['expense'] as const,
  mine: (status: string, page: number) => [...expenseKeys.all, 'mine', status, page] as const,
  pending: (status: string, page: number) => [...expenseKeys.all, 'pending', status, page] as const,
  detail: (id: number) => [...expenseKeys.all, 'detail', id] as const,
}

export function useMyExpenses(status: string, page: number) {
  return useQuery({
    queryKey: expenseKeys.mine(status, page),
    queryFn: () => api.get<PageResponse<ExpenseListItem>>('/expenses/me', { status: status || undefined, page }),
    placeholderData: keepPreviousData,
  })
}

export function useExpenseInbox(status: string, page: number) {
  return useQuery({
    queryKey: expenseKeys.pending(status, page),
    queryFn: () => api.get<PageResponse<ExpenseListItem>>('/expenses/pending', { status, page }),
    placeholderData: keepPreviousData,
  })
}

export function useExpenseDetail(id: number | null) {
  return useQuery({
    queryKey: expenseKeys.detail(id ?? 0),
    queryFn: () => api.get<ExpenseDetail>(`/expenses/${id}`),
    enabled: id != null,
  })
}

function useExpenseMutation<V, R = void>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: expenseKeys.all })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useRequestExpense = () => useExpenseMutation((body: ExpenseInput) => api.post<number>('/expenses', body))
export const useCancelExpense = () => useExpenseMutation((id: number) => api.post<void>(`/expenses/${id}/cancel`))
export const useApproveExpense = () => useExpenseMutation((id: number) => api.post<void>(`/expenses/${id}/approve`))
export const useRejectExpense = () =>
  useExpenseMutation(({ id, reason }: { id: number; reason: string }) =>
    api.post<void>(`/expenses/${id}/reject`, { reason }),
  )
