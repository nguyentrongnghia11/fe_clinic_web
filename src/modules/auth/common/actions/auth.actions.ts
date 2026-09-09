'use server'

import axios from 'axios'
import { cookies } from 'next/headers'
import * as authService from '../services/authService'

export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string }

function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join('; ')
    if (typeof message === 'string') return message
  }
  return error instanceof Error ? error.message : 'Yêu cầu thất bại'
}

export async function registerAction(
  payload: authService.RegisterPayload,
): Promise<ActionResult> {
  try {
    await authService.register(payload)
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}

export async function checkEmailAction(
  email: string,
): Promise<ActionResult<{ isValid: boolean }>> {
  try {
    return { success: true, data: await authService.checkEmail(email) }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}

export async function verifyOtpAction(
  payload: authService.VerifyOtpPayload,
): Promise<ActionResult> {
  try {
    await authService.verifyOtp(payload)
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}

export async function resendOtpAction(email: string): Promise<ActionResult> {
  try {
    await authService.resendOtp(email)
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}

export async function loginAction(
  payload: authService.LoginPayload,
): Promise<ActionResult<{ user: authService.AuthUser }>> {
  try {
    const result = await authService.login(payload)
    const cookieStore = await cookies()
    const isProduction = process.env.NODE_ENV === 'production'

    cookieStore.set('token', result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 24 * 60 * 60, // 24 giờ
    })
    cookieStore.set('refreshToken', result.refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 ngày
    })
    return { success: true, data: { user: result.user } }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}

export async function googleOneTapLoginAction(
  idToken: string,
): Promise<ActionResult<{ user: authService.AuthUser }>> {
  try {
    const result = await authService.loginWithGoogleIdToken(idToken)
    const cookieStore = await cookies()
    const isProduction = process.env.NODE_ENV === 'production'

    cookieStore.set('token', result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 24 * 60 * 60,
    })
    if (result.refreshToken) {
      cookieStore.set('refreshToken', result.refreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      })
    }
    return { success: true, data: { user: result.user } }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}

export async function refreshTokenAction(): Promise<ActionResult<{ token: string }>> {
  try {
    const cookieStore = await cookies()
    const refreshToken = cookieStore.get('refreshToken')?.value
    if (!refreshToken) {
      cookieStore.delete('token')
      return { success: false, error: 'Không tìm thấy refresh token' }
    }

    const refreshed = await authService.refreshTokens(refreshToken)
    const isProduction = process.env.NODE_ENV === 'production'

    cookieStore.set('token', refreshed.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 24 * 60 * 60,
    })
    if (refreshed.refreshToken) {
      cookieStore.set('refreshToken', refreshed.refreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      })
    }
    return { success: true, data: { token: refreshed.token } }
  } catch (error) {
    try {
      const cookieStore = await cookies()
      cookieStore.delete('token')
      cookieStore.delete('refreshToken')
    } catch {
      // ignore
    }
    return { success: false, error: errorMessage(error) }
  }
}

export async function getCurrentUserAction(): Promise<ActionResult<authService.AuthUser>> {
  try {
    const cookieStore = await cookies()
    let token = cookieStore.get('token')?.value
    const refreshToken = cookieStore.get('refreshToken')?.value

    // Nếu không có access token nhưng có refresh token -> tự refresh lấy token mới
    if (!token && refreshToken) {
      const refreshRes = await refreshTokenAction()
      if (refreshRes.success) {
        token = refreshRes.data.token
      }
    }

    if (!token) {
      return { success: false, error: 'Chưa đăng nhập' }
    }

    try {
      const user = await authService.fetchUserByToken(token)
      return { success: true, data: user }
    } catch (err: any) {
      // Nếu token hết hạn (401) và còn refresh token -> thử refresh tiếp
      if (refreshToken) {
        const refreshRes = await refreshTokenAction()
        if (refreshRes.success) {
          const user = await authService.fetchUserByToken(refreshRes.data.token)
          return { success: true, data: user }
        }
      }
      return { success: false, error: errorMessage(err) }
    }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}

export async function getCurrentPermissionsAction(): Promise<{ id: string; resource: string; action: string }[]> {
  try {
    const cookieStore = await cookies()
    let token = cookieStore.get('token')?.value
    if (!token) {
      const refreshRes = await refreshTokenAction()
      if (refreshRes.success) {
        token = refreshRes.data.token
      }
    }
    if (!token) return []
    const response = await authService.fetchPermissionsAPI(token)
    return Array.isArray(response)
      ? response.map((p) => ({
        id: p.id || '',
        resource: p.resource || '',
        action: p.action || '',
      }))
      : []
  } catch {
    return []
  }
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('token')?.value
  try {
    if (accessToken) await authService.logoutAPI(accessToken)
  } catch {
    // Cookies must still be removed when the backend session already expired.
  } finally {
    cookieStore.delete('token')
    cookieStore.delete('refreshToken')
  }
}

export async function setAuthCookiesAction(
  token: string,
  refreshToken?: string,
): Promise<ActionResult> {
  try {
    const cookieStore = await cookies()
    const isProduction = process.env.NODE_ENV === 'production'

    cookieStore.set('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 24 * 60 * 60,
    })
    if (refreshToken) {
      cookieStore.set('refreshToken', refreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      })
    }
    return { success: true, data: undefined }
  } catch (error) {
    return { success: false, error: errorMessage(error) }
  }
}
