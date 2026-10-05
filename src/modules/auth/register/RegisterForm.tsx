"use client";
import { useState } from "react";
import type React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import validator from "validator";
import { User, Mail, Phone, Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { registerAction, loginAction } from "../common/actions/auth.actions";
import { initiateGoogleLogin } from "../common/services/authService";
import { useAuth } from "@/context/AuthContext";

const RegisterForm = () => {
  const router = useRouter();
  const { login: authLogin } = useAuth();

  const [fullName, setFullName] = useState("");
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Nhận biết nhanh người dùng đang nhập Số điện thoại hay Email
  const isInputEmail = account.includes("@");
  const isPhoneLikely = !isInputEmail && /^[0-9+]+$/.test(account.replace(/[\s.-]/g, ""));

  const validateForm = (): boolean => {
    setError("");

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError("Vui lòng nhập họ và tên đầy đủ.");
      return false;
    }

    const cleanAccount = account.trim();
    if (!cleanAccount) {
      setError("Vui lòng nhập số điện thoại hoặc email.");
      return false;
    }

    if (cleanAccount.includes("@")) {
      if (!validator.isEmail(cleanAccount)) {
        setError("Định dạng email không hợp lệ (Ví dụ: name@example.com).");
        return false;
      }
    } else {
      const cleanPhone = cleanAccount.replace(/[\s.-]/g, "");
      const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
      if (!phoneRegex.test(cleanPhone)) {
        setError("Số điện thoại không hợp lệ (Ví dụ: 0912345678 hoặc +84912345678).");
        return false;
      }
    }

    if (password.length < 8) {
      setError("Mật khẩu phải có tối thiểu 8 ký tự.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError("");
      setSuccessMsg("");

      const cleanAccount = account.trim();
      const isEmail = cleanAccount.includes("@");

      // Gọi API đăng ký
      const result = await registerAction({
        email: cleanAccount,
        password,
        fullName: fullName.trim(),
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      // Xử lý luồng sau khi đăng ký thành công
      if (isEmail) {
        localStorage.setItem("verificationEmail", cleanAccount.toLowerCase());
        localStorage.setItem("verificationTimeLeft", "60");
        router.push("/verify-email");
      } else {
        // Đăng ký bằng Số điện thoại: Tự động đăng nhập luôn
        setSuccessMsg("Đăng ký thành công! Đang tự động đăng nhập...");
        try {
          const loginRes = await loginAction({ email: cleanAccount, password });
          if (loginRes.success && loginRes.data?.user) {
            await authLogin(loginRes.data.user as any);
            router.push("/");
            return;
          }
        } catch {
          // fallback sang trang login
        }
        router.push("/login");
      }
    } catch (err) {
      console.error("Registration error:", err);
      setError(err instanceof Error ? err.message : "Đăng ký thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    initiateGoogleLogin();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-neutral-100/70 px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[850px] bg-white rounded-lg shadow-xl border border-neutral-200/80 overflow-hidden flex flex-col md:flex-row my-auto"
      >
        {/* Khối trái: Hình ảnh tự nhiên, không ám xanh */}
        <div
          className="hidden md:flex md:w-1/2 relative bg-neutral-100 bg-cover bg-center self-stretch"
          style={{
            backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBoNc2luxMnnRcJNoZH89NqgxpnolVxAO2XLtPMwJXUdZhbMCJZIslE4I3_9e_gVSGWcGkwb-yB3X_FXK-SmXZANMvx15Kjv4S9uhOkngGICXNmbiZLe6MACLOhKWXtIhcO9_m32smyGVOpu5va4c4sfInsWo9icw7eThOWm-MmNKf40cAWbeY5Rr4XUEhocVCdULwcA9zsntwzX3Kmt7qiFkxvRH6GiCw2UB-sTIhthm7XznEe2g')"
          }}
        >
          {/* Lớp phủ tối tự nhiên trong suốt, hoàn toàn không bị ám màu xanh */}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/85 via-neutral-900/30 to-transparent flex flex-col justify-end p-7 lg:p-9">
            <div className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg mb-3 shadow-sm w-fit">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-6 w-auto object-contain" />
            </div>
            <p className="font-sans text-xs lg:text-sm text-neutral-200 leading-relaxed max-w-xs">
              Đồng hành cùng sức khỏe gia đình bạn với tiêu chuẩn lâm sàng và công nghệ y tế tiên tiến.
            </p>
          </div>
        </div>

        {/* Khối phải: Form đăng ký 3 trường tinh gọn */}
        <div className="w-full md:w-1/2 p-7 md:p-9 flex flex-col justify-center bg-white self-stretch">
          <div className="w-full max-w-[340px] mx-auto">
            {/* Mobile Branding */}
            <div className="md:hidden flex items-center justify-center mb-5">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-8 w-auto object-contain" />
            </div>

            <div className="mb-5">
              <h1 className="text-xl lg:text-2xl font-bold text-neutral-800 mb-1 tracking-tight">
                Đăng ký tài khoản
              </h1>
              <p className="text-xs text-neutral-500">
                Tạo tài khoản nhanh chóng chỉ với 1 bước đơn giản.
              </p>
            </div>

            {/* Thông báo lỗi / thành công */}
            {error && (
              <div className="mb-4 flex items-center gap-2 p-2.5 bg-red-50 border border-red-200/80 rounded-lg text-xs text-red-600">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 flex items-center gap-2 p-2.5 bg-emerald-50 border border-emerald-200/80 rounded-lg text-xs text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Trường 1: Họ và tên */}
              <div>
                <label htmlFor="fullName" className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                  Họ và tên
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    id="fullName"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Nhập họ và tên đầy đủ"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50/50 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Trường 2: Số điện thoại hoặc Email (1 ô duy nhất) */}
              <div>
                <label htmlFor="account" className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                  Số điện thoại hoặc Email
                </label>
                <div className="relative">
                  {isPhoneLikely ? (
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600 transition-colors" />
                  ) : (
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 transition-colors" />
                  )}
                  <input
                    id="account"
                    name="account"
                    type="text"
                    autoComplete="username"
                    placeholder="09xx xxx xxx hoặc email@..."
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50/50 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Trường 3: Mật khẩu (có icon mắt, không ô xác nhận) */}
              <div>
                <label htmlFor="password" className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Tối thiểu 8 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-neutral-50/50 border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all duration-200"
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-600 transition-colors"
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Nút Đăng ký ngay */}
              <div className="pt-1.5">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-sm rounded-lg border border-emerald-200/90 hover:border-emerald-300 shadow-2xs active:bg-emerald-200/70 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                      <span>Đang xử lý...</span>
                    </>
                  ) : (
                    <span>Đăng ký ngay</span>
                  )}
                </button>
              </div>

              {/* Điều khoản mờ dưới nút */}
              <p className="text-[11px] text-neutral-400 text-center leading-relaxed">
                Bằng việc bấm Đăng ký, bạn đồng ý với{" "}
                <Link href="/terms" className="text-neutral-600 hover:text-emerald-700 underline underline-offset-2">
                  Điều khoản
                </Link>{" "}
                &{" "}
                <Link href="/privacy" className="text-neutral-600 hover:text-emerald-700 underline underline-offset-2">
                  Chính sách
                </Link>{" "}
                của VitaCare.
              </p>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-neutral-200"></div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                hoặc đăng ký với
              </span>
              <div className="flex-1 h-px bg-neutral-200"></div>
            </div>

            {/* Google Register */}
            <button
              type="button"
              onClick={handleGoogleRegister}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-neutral-200 rounded-lg text-neutral-700 font-medium text-sm hover:bg-neutral-50 hover:border-neutral-300 transition-all duration-200 shadow-sm mb-4"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.76-2.1-6.7-4.94H1.31v3.15C3.32 21.36 7.37 24 12 24z"/>
                <path fill="#FBBC05" d="M5.3 14.26c-.24-.72-.38-1.49-.38-2.26s.14-1.54.38-2.26V6.59H1.31C.48 8.24 0 10.06 0 12s.48 3.76 1.31 5.41l3.99-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.32 2.64 1.31 6.59l3.99 3.15c.94-2.84 3.58-4.99 6.7-4.99z"/>
              </svg>
              <span>Đăng ký với Google</span>
            </button>

            {/* Chuyển sang đăng nhập */}
            <div className="text-center pt-3 border-t border-neutral-100">
              <p className="text-xs text-neutral-500">
                Đã có tài khoản?{" "}
                <Link href="/login" className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline">
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterForm;
