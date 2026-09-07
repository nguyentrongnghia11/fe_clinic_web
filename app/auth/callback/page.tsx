'use client'

import React, { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { setAuthCookiesAction } from '@/modules/auth/common/actions/auth.actions'
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login } = useAuth()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')
    const refreshToken = searchParams.get('refreshToken') || undefined

    if (!token) {
      setStatus('error')
      setErrorMessage('Không nhận được token xác thực từ Google.')
      return
    }

    const processAuth = async () => {
      try {
        // 1. Lưu token vào HttpOnly Cookies qua Server Action
        const cookieResult = await setAuthCookiesAction(token, refreshToken)
        if (!cookieResult.success) {
          throw new Error(cookieResult.error || 'Lỗi lưu thông tin phiên đăng nhập.')
        }

        // 2. Kích hoạt AuthContext tải lại thông tin người dùng
        await login()

        setStatus('success')
        setTimeout(() => {
          const redirectParam = searchParams.get('redirect') || (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("redirect") : null)
          if (redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")) {
            router.replace(redirectParam)
          } else {
            router.replace('/')
          }
        }, 800)
      } catch (err: any) {
        setStatus('error')
        setErrorMessage(err?.message || 'Đăng nhập Google thất bại.')
      }
    }

    processAuth()
  }, [searchParams, login, router])

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xl text-center space-y-4">
        {status === 'loading' && (
          <div className="space-y-3">
            <div className="inline-flex p-3 bg-emerald-50 rounded-2xl text-emerald-600">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Đang hoàn tất đăng nhập Google</h2>
            <p className="text-xs text-slate-500">Hệ thống đang thiết lập phiên làm việc an toàn của bạn...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-3">
            <div className="inline-flex p-3 bg-emerald-50 rounded-2xl text-emerald-600">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Đăng nhập thành công!</h2>
            <p className="text-xs text-slate-500">Đang chuyển hướng về trang chủ...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <div className="inline-flex p-3 bg-rose-50 rounded-2xl text-rose-600">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Đăng nhập thất bại</h2>
            <p className="text-xs text-rose-600 font-medium">{errorMessage}</p>
            <button
              type="button"
              onClick={() => router.replace('/login')}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition"
            >
              Quay lại trang Đăng nhập
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  )
}
