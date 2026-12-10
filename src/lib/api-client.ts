import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:8011/api/v1'
).trim().replace(/\/+$/, '')

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15_000,
  withCredentials: true,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

// Tự động chuyển sang relative path /api/v1 khi chạy trên trình duyệt khác origin với backend
// để gửi kèm first-party httpOnly cookie qua Next.js rewrites và tránh lỗi Mixed Content / third-party cookie
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined' && config.baseURL && /^https?:\/\//i.test(config.baseURL)) {
    try {
      const targetOrigin = new URL(config.baseURL).origin
      if (targetOrigin !== window.location.origin) {
        config.baseURL = '/api/v1'
      }
    } catch {
      if (window.location.protocol === 'https:' && config.baseURL.startsWith('http://')) {
        config.baseURL = '/api/v1'
      }
    }
  }
  return config
})

type RetryableRequest = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshPromise: Promise<void> | null = null

async function refreshSession(): Promise<void> {
  const { refreshTokenAction } = await import('@/modules/auth/common/actions/auth.actions')
  const result = await refreshTokenAction()
  if (!result.success) {
    throw new Error(result.error)
  }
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
  let curr: any = payload
  while (curr && typeof curr === 'object' && 'data' in curr && ('success' in curr || 'statusCode' in curr)) {
    curr = curr.data
  }
  return curr as T
}

export const cleanParams = (params: Record<string, any> = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) =>
        value !== '' &&
        value !== null &&
        value !== undefined &&
        (typeof value !== 'number' || !Number.isNaN(value)),
    ),
  )
