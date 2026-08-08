import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

const rawBaseUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000')
  .replace(/\/$/, '')

export const apiClient = axios.create({
  baseURL: rawBaseUrl.endsWith('/api/v1')
    ? rawBaseUrl
    : rawBaseUrl.endsWith('/api')
      ? `${rawBaseUrl}/v1`
      : `${rawBaseUrl}/api/v1`,
  timeout: 15_000,
  withCredentials: true,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

type RetryableRequest = InternalAxiosRequestConfig & { _retry?: boolean }
type RefreshResponse = {
  token: string
  refreshToken?: string
  tokenExpires: number
}

let refreshPromise: Promise<string> | null = null

function isTokenExpiring(token: string, bufferSeconds = 30): boolean {
  try {
    const payloadPart = token.split('.')[1]
    if (!payloadPart) return true
    const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(window.atob(normalized)) as { exp?: number }
    return !payload.exp || payload.exp <= Math.floor(Date.now() / 1000) + bufferSeconds
  } catch {
    return true
  }
}

async function refreshAccessToken(): Promise<string> {
  const response = await apiClient.post<NestResponse<RefreshResponse> | RefreshResponse>(
    '/auth/refresh',
    {},
  )
  const result = unwrapNestResponse(response.data)
  if (!result.token) throw new Error('Backend không trả access token mới.')
  window.localStorage.setItem('token', result.token)
  return result.token
}

apiClient.interceptors.request.use(async (config) => {
  if (typeof window !== 'undefined') {
    let token = window.localStorage.getItem('token')
    const isRefreshRequest = config.url?.includes('/auth/refresh')
    if (token && !isRefreshRequest && isTokenExpiring(token)) {
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null
      })
      token = await refreshPromise
    }
    if (token && !isRefreshRequest) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryableRequest | undefined
    const isBrowser = typeof window !== 'undefined'
    const hasAccessToken = isBrowser && Boolean(window.localStorage.getItem('token'))
    const isRefreshRequest = request?.url?.includes('/auth/refresh')

    if (
      isBrowser &&
      error.response?.status === 401 &&
      request &&
      !request._retry &&
      !isRefreshRequest &&
      hasAccessToken
    ) {
      request._retry = true
      try {
        refreshPromise ??= refreshAccessToken().finally(() => {
          refreshPromise = null
        })
        const newToken = await refreshPromise
        request.headers.Authorization = `Bearer ${newToken}`
        return apiClient(request)
      } catch (refreshError) {
        window.localStorage.removeItem('token')
        if (window.location.pathname !== '/login') {
          const redirect = `${window.location.pathname}${window.location.search}`
          window.location.assign(`/login?redirect=${encodeURIComponent(redirect)}`)
        }
        return Promise.reject(refreshError)
      }
    }
    return Promise.reject(error)
  },
)

export type NestResponse<T> = {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export function unwrapNestResponse<T>(payload: NestResponse<T> | T): T {
  if (payload && typeof payload === 'object' && 'data' in payload && 'success' in payload) {
    return (payload as NestResponse<T>).data
  }
  return payload as T
}
