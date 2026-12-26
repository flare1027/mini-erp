import axios, { AxiosError } from 'axios'
import type { ApiError, ApiResponse } from './types'

const TOKEN_KEY = 'accessToken'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiRequestError extends Error {
  readonly code: string
  readonly status?: number

  constructor(error: ApiError, status?: number) {
    super(error.message)
    this.code = error.code
    this.status = status
  }
}

const http = axios.create({ baseURL: '/api', timeout: 15_000 })

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

function toApiError(e: unknown): ApiRequestError {
  if (e instanceof AxiosError) {
    const body = e.response?.data as ApiResponse<unknown> | undefined
    if (body?.error) return new ApiRequestError(body.error, e.response?.status)
    return new ApiRequestError({ code: 'NETWORK', message: e.message }, e.response?.status)
  }
  return new ApiRequestError({ code: 'UNKNOWN', message: String(e) })
}

/** ApiResponse envelope는 여기서만 해체한다. 호출부는 data만 받는다. */
async function request<T>(fn: () => Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    const { data: body } = await fn()
    if (!body.success) throw new ApiRequestError(body.error ?? { code: 'UNKNOWN', message: '요청 실패' })
    return body.data as T
  } catch (e) {
    const err = e instanceof ApiRequestError ? e : toApiError(e)
    // 토큰이 있었는데 401이면 만료/위조 → 로그인 화면으로. (로그인 실패 401은 토큰이 없으므로 제외)
    if (err.status === 401 && tokenStorage.get()) {
      tokenStorage.clear()
      window.location.assign('/login')
    }
    throw err
  }
}

export const api = {
  get: <T>(url: string, params?: object) => request<T>(() => http.get(url, { params })),
  post: <T>(url: string, body?: unknown) => request<T>(() => http.post(url, body)),
  put: <T>(url: string, body?: unknown) => request<T>(() => http.put(url, body)),
  patch: <T>(url: string, body?: unknown) => request<T>(() => http.patch(url, body)),
  delete: <T>(url: string) => request<T>(() => http.delete(url)),
  upload: <T>(url: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<T>(() => http.post(url, form, { timeout: 60_000 }))
  },
}

/** 인증 헤더가 필요해서 <a href>로는 못 받는다. blob으로 받아 임시 링크로 저장시킨다. */
export async function downloadFile(url: string, fileName: string) {
  try {
    const res = await http.get<Blob>(url, { responseType: 'blob', timeout: 60_000 })
    const href = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = href
    a.download = fileName
    a.click()
    URL.revokeObjectURL(href)
  } catch (e) {
    throw toApiError(e)
  }
}
