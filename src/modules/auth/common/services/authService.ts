import { apiClient, NestResponse, unwrapNestResponse } from '@/lib/api-client'

export type RegisterPayload = { email: string; password: string; fullName: string }
export type VerifyOtpPayload = { email: string; otp: string }
export type LoginPayload = { email: string; password: string }
export type AuthUser = {
  id: string
  email: string
  fullName?: string
  role: string
  avatar?: string
}
export type LoginResponse = {
  token: string
  refreshToken: string
  tokenExpires: number
  user: AuthUser
}
export type AuthPermission = {
  id: string
  resource: string
  action: string
}
export type PasswordResetResponse = { success: boolean; message: string }

export async function register(payload: RegisterPayload): Promise<void> {
  await apiClient.post('/auth/register', payload)
}

export const registerAPI = register

export async function checkEmail(email: string): Promise<{ isValid: boolean }> {
  const response = await apiClient.get<
    NestResponse<{ isValid: boolean }> | { isValid: boolean }
  >('/auth/check-email', { params: { email } })
  return unwrapNestResponse(response.data)
}

export const checkEmailAPI = checkEmail

export async function verifyOtp(payload: VerifyOtpPayload): Promise<void> {
  await apiClient.post('/auth/verify-otp', payload)
}

export async function resendOtp(email: string): Promise<void> {
  await apiClient.post('/auth/resend-otp', { email })
}

export const resendRegistrationOtpAPI = resendOtp

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await apiClient.post<NestResponse<LoginResponse> | LoginResponse>(
    '/auth/login',
    payload,
  )
  return unwrapNestResponse(response.data)
}

export function loginAPI(email: string, password: string): Promise<LoginResponse> {
  return login({ email, password })
}

export async function refreshTokens(refreshToken: string): Promise<{ token: string; refreshToken: string; tokenExpires: number }> {
  const response = await apiClient.post<NestResponse<{ token: string; refreshToken: string; tokenExpires: number }> | { token: string; refreshToken: string; tokenExpires: number }>(
    '/auth/refresh',
    { refreshToken },
  )
  return unwrapNestResponse(response.data)
}

export async function fetchUserByToken(token: string): Promise<AuthUser> {
  const response = await apiClient.get<NestResponse<AuthUser> | AuthUser>('/auth/status', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return unwrapNestResponse(response.data)
}

export async function fetchPermissionsAPI(token?: string): Promise<AuthPermission[]> {
  try {
    const response = await apiClient.get<NestResponse<AuthPermission[]> | AuthPermission[]>('/permissions/me', token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined)
    return unwrapNestResponse(response.data) || []
  } catch {
    return []
  }
}

export async function logoutAPI(token?: string): Promise<void> {
  await apiClient.post('/auth/logout', {}, token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : undefined)
}

export async function requestPasswordResetAPI(
  email: string,
  _resetMethod: 'link' | 'otp',
): Promise<PasswordResetResponse> {
  void _resetMethod
  await apiClient.post('/auth/forgot-password', { email })
  return { success: true, message: 'Email đặt lại mật khẩu đã được gửi.' }
}

export async function verifyOtpAPI(email: string, otp: string): Promise<PasswordResetResponse> {
  await verifyOtp({ email, otp })
  return { success: true, message: 'Xác thực OTP thành công.' }
}

export async function resetPasswordWithTokenAPI(
  hash: string,
  password: string,
): Promise<PasswordResetResponse> {
  await apiClient.post('/auth/reset-password', { hash, password })
  return { success: true, message: 'Đặt lại mật khẩu thành công.' }
}

export async function resetPasswordWithOtpAPI(
  _email: string,
  _otp: string,
  _newPassword: string,
): Promise<PasswordResetResponse> {
  void _email
  void _otp
  void _newPassword
  throw new Error('Backend chưa hỗ trợ đặt lại mật khẩu bằng OTP.')
}

export function initiateGoogleLogin(): void {
  const baseUrl = String(apiClient.defaults.baseURL || '').replace(/\/$/, '')
  window.location.href = `${baseUrl}/auth/google`
}

export async function handleGoogleCallback(token: string): Promise<LoginResponse> {
  const user = await fetchUserByToken(token)
  return { token, refreshToken: '', tokenExpires: 0, user }
}

export async function loginWithGoogleIdToken(idToken: string): Promise<LoginResponse> {
  const response = await apiClient.post<NestResponse<LoginResponse> | LoginResponse>(
    '/auth/google',
    { idToken },
  )
  return unwrapNestResponse(response.data)
}
