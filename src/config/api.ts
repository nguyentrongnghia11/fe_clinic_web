// Compatibility layer cho các module cũ. Toàn bộ ứng dụng chỉ dùng
// một Axios instance được khởi tạo tại src/lib/api-client.ts.
import { apiClient } from '@/lib/api-client'

export const API_URL = String(apiClient.defaults.baseURL || '')
export const API_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
}
export const API_TIMEOUT = 15_000

export const getAuthHeaders = (token?: string | null) => ({
  ...API_HEADERS,
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
})

export const buildApiUrl = (endpoint: string) =>
  `${API_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`

export default apiClient
