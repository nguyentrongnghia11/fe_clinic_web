"use client";
import { useEffect, useState } from "react";
import type React from "react";

import { loginAction } from "../common/actions/auth.actions";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { initiateGoogleLogin } from "../common/services/authService";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formMessage, setFormMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const { login: authLogin } = useAuth();

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedEmail = localStorage.getItem("client_remember_email");
        const savedRemember = localStorage.getItem("client_remember_pref");
        if (savedEmail) {
          setEmail(savedEmail);
        }
        if (savedRemember !== null) {
          setRememberMe(savedRemember === "true");
        }
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const account = email.trim();

  if (!account) {
    setFormMessage({ type: "error", text: "Vui lòng nhập email" });
    return;
  }

  if (!account.includes("@")) {
    setFormMessage({ type: "error", text: "Email không đúng định dạng" });
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account)) {
    setFormMessage({ type: "error", text: "Email không đúng định dạng" });
    return;
  }

  if (!password) {
    setFormMessage({ type: "error", text: "Vui lòng nhập mật khẩu" });
    return;
  }

  if (password.length < 8) {
    setFormMessage({ type: "error", text: "Mật khẩu phải có ít nhất 8 ký tự" });
    return;
  }

  if (password.length > 24) {
    setFormMessage({ type: "error", text: "Mật khẩu phải có từ 8 đến 24 ký tự" });
    return;
  }

  setIsLoggingIn(true);


    try {
      const result = await loginAction({ email, password });
      if (!result.success) throw new Error(result.error);

      if (typeof window !== "undefined") {
        try {
          if (rememberMe) {
            localStorage.setItem("client_remember_email", email);
            localStorage.setItem("client_remember_pref", "true");
          } else {
            localStorage.removeItem("client_remember_email");
            localStorage.setItem("client_remember_pref", "false");
          }
        } catch {
          // ignore storage errors
        }
      }

      setFormMessage({ type: "success", text: "Đăng nhập thành công! Đang chuyển hướng..." });
      await authLogin(result.data?.user as any);
    } catch (error: unknown) {
      console.error("Lỗi đăng nhập:", error);
      setFormMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Đăng nhập thất bại.",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogin = () => {
    initiateGoogleLogin();
  };

  return (
    <div className="min-h-screen w-full flex items-start md:items-center justify-center bg-white md:bg-neutral-100/70 px-0 md:px-4 py-0 md:py-6">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[850px] bg-white rounded-none md:rounded-lg shadow-none md:shadow-xl border-0 md:border md:border-neutral-200/80 overflow-hidden flex flex-col md:flex-row md:my-auto"
      >
        {/* Left Side: Clean Natural Photo (Không ám xanh) */}
        <div
          className="hidden md:flex md:w-1/2 relative bg-neutral-100 bg-cover bg-center self-stretch"
          style={{
            backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBoNc2luxMnnRcJNoZH89NqgxpnolVxAO2XLtPMwJXUdZhbMCJZIslE4I3_9e_gVSGWcGkwb-yB3X_FXK-SmXZANMvx15Kjv4S9uhOkngGICXNmbiZLe6MACLOhKWXtIhcO9_m32smyGVOpu5va4c4sfInsWo9icw7eThOWm-MmNKf40cAWbeY5Rr4XUEhocVCdULwcA9zsntwzX3Kmt7qiFkxvRH6GiCw2UB-sTIhthm7XznEe2g')"
          }}
        >
          {/* Lớp phủ tối tự nhiên trong suốt, hoàn toàn không bị ám màu xanh */}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/85 via-neutral-900/30 to-transparent flex flex-col justify-end p-7 lg:p-9">
            <div className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-lg mb-3 shadow-sm w-fit">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-9 w-auto object-contain" />
            </div>
            <p className="font-sans text-xs lg:text-sm text-neutral-200 leading-relaxed max-w-xs">
              Hệ thống chăm sóc sức khỏe và đặt lịch khám thông minh, an toàn và hiệu quả hàng đầu.
            </p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-1/2 px-6 pt-10 pb-8 md:p-9 flex flex-col justify-center bg-white self-stretch">
          <div className="w-full max-w-[360px] mx-auto">
            {/* Mobile Branding */}
            <div className="md:hidden flex items-center justify-center mb-6">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-20 w-auto object-contain" />
            </div>

            <div className="mb-3">
              <h1 className="text-xl lg:text-2xl font-bold text-neutral-800 mb-1 tracking-tight">
                Đăng nhập
              </h1>
              <p className="text-xs text-neutral-500">
                Chào mừng trở lại. Vui lòng đăng nhập vào tài khoản của bạn.
              </p>
            </div>

            <div className="min-h-[40px] flex items-center mb-3">
              {formMessage && (
                <div
                  role={formMessage.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                  className={`w-full rounded-md border px-3 py-2 text-xs font-medium transition-opacity duration-150 ${isLoggingIn ? "opacity-50" : "opacity-100"} ${formMessage.type === "error"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-green-200 bg-green-50 text-green-700"
                    }`}
                >
                  {formMessage.text}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} method="post" action="#" className="space-y-4">

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    id="email"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Nhập email đăng nhập"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50/50 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="password" className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                    Mật khẩu
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-medium text-brand hover:underline"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-10 py-2.5 bg-neutral-50/50 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    id="remember-me"
                    name="remember"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border border-neutral-300 checked:bg-emerald-600 checked:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 cursor-pointer"
                  />
                  <span className="text-xs text-neutral-600">Ghi nhớ đăng nhập</span>
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand text-white font-semibold text-sm rounded-lg border border-brand shadow-2xs active:bg-brand-dark transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  "Đăng nhập"
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-neutral-200"></div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">hoặc đăng nhập với</span>
              <div className="flex-1 h-px bg-neutral-200"></div>
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-neutral-200 rounded-lg text-neutral-700 font-medium text-sm hover:bg-neutral-50 hover:border-neutral-300 transition-all duration-200 mb-4 shadow-sm"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.76-2.1-6.7-4.94H1.31v3.15C3.32 21.36 7.37 24 12 24z"/>
                <path fill="#FBBC05" d="M5.3 14.26c-.24-.72-.38-1.49-.38-2.26s.14-1.54.38-2.26V6.59H1.31C.48 8.24 0 10.06 0 12s.48 3.76 1.31 5.41l3.99-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.32 2.64 1.31 6.59l3.99 3.15c.94-2.84 3.58-4.99 6.7-4.99z"/>
              </svg>
              <span>Đăng nhập với Google</span>
            </button>

            {/* Register Link */}
            <p className="text-center text-xs text-neutral-500">
              Chưa có tài khoản?{" "}
              <Link
                href="/register"
                className="font-semibold text-brand hover:text-[#218838] hover:underline"
              >
                Đăng ký tài khoản mới
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginForm;
