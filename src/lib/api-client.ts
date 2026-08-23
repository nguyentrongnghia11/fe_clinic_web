import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

const baseURL = ((
  typeof window === 'undefined'
    ? process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL
    : process.env.NEXT_PUBLIC_API_BASE_URL
) || 'http://localhost:8011/api/v1').trim().replace(/\/+$/, '')

export const apiClient = axios.create({
  baseURL,
  timeout: 15_000,
  withCredentials: true,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

type RetryableRequest = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshPromise: Promise<void> | null = null

async function refreshSession(): Promise<void> {
  await apiClient.post('/auth/refresh', {})
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryableRequest | undefined
    const isBrowser = typeof window !== 'undefined'
    const isRefreshRequest = request?.url?.includes('/auth/refresh')
    const isStatusRequest = request?.url?.includes('/auth/status')

    if (
      isBrowser &&
      error.response?.status === 401 &&
      request &&
      !request._retry &&
      !isRefreshRequest &&
      !isStatusRequest
    ) {
      request._retry = true
      try {
        refreshPromise ??= refreshSession().finally(() => {
          refreshPromise = null
        })
        await refreshPromise
        return apiClient(request)
      } catch (refreshError) {
        if (!isStatusRequest && window.location.pathname !== '/login') {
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
