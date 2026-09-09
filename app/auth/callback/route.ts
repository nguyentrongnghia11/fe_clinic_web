import { NextResponse, type NextRequest } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const token = searchParams.get('token')
  const refreshToken = searchParams.get('refreshToken')
  const redirectParam = searchParams.get('redirect')

  const targetPath =
    redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : '/'

  // Nếu không nhận được token, điều hướng về login kèm thông báo lỗi
  if (!token) {
    return NextResponse.redirect(new URL('/login?error=google_token_missing', request.url))
  }

  const cookieStore = await cookies()
  const isProduction = process.env.NODE_ENV === 'production'

  // Lưu HttpOnly cookie cho phiên đăng nhập an toàn
  cookieStore.set('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    path: '/',
    maxAge: 24 * 60 * 60, // 24h
  })

  if (refreshToken) {
    cookieStore.set('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 ngày
    })
  }

  // Chuyển hướng người dùng thẳng về trang đích với cookie đã được đính kèm đầy đủ
  return NextResponse.redirect(new URL(targetPath, request.url))
}
