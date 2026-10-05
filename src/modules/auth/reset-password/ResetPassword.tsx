"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePasswordReset } from "../common/hooks/usePasswordReset";
import Link from "next/link";
import AuthLayout from "../common/components/AuthLayout";
import { KeyRound, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft, Loader2, Key } from "lucide-react";

const ResetPassword = () => {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);
  const { loading, error, resetPasswordWithToken, resetPasswordWithOtp } = usePasswordReset();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) return;

    try {
      if (token) {
        await resetPasswordWithToken(token, password);
      } else if (email && otp) {
        await resetPasswordWithOtp(email, otp, password);
      }
      setSuccess(true);
    } catch {
      // Error handled in hook
    }
  };

  if (success) {
    return (
      <AuthLayout
        title="Đặt lại mật khẩu thành công"
        subtitle="Mật khẩu của bạn đã được thay đổi"
        showDecorations={false}
      >
        <div className="animate-fade-in text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <p className="text-sm text-neutral-500 mb-6">Bạn có thể đăng nhập ngay với mật khẩu mới.</p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-lg text-white font-semibold text-sm shadow-navy bg-emerald-700 hover:bg-emerald-800 transition-all duration-200 active:scale-[0.99] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Đăng nhập ngay
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Đặt lại mật khẩu"
      subtitle={token ? "Nhập mật khẩu mới cho tài khoản của bạn" : "Nhập mã OTP và mật khẩu mới"}
      showDecorations={false}
    >
      <div className="animate-fade-in">
        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <KeyRound className="w-7 h-7 text-emerald-700" />
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {!token && (
            <div>
              <label htmlFor="otp" className="block text-sm font-semibold text-neutral-700 mb-1.5">
                Mã OTP <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                <input
                  id="otp"
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Nhập mã OTP 6 chữ số"
                  pattern="[0-9]{6}"
                  title="Mã OTP gồm 6 chữ số"
                  className="admin-input pl-10 text-center tracking-[0.3em] text-base font-medium"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-neutral-700 mb-1.5">
              Mật khẩu mới <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ít nhất 6 ký tự"
                minLength={6}
                className="admin-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-semibold text-neutral-700 mb-1.5">
              Xác nhận mật khẩu mới <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
              <input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                minLength={6}
                className="admin-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg text-white font-semibold text-sm shadow-navy transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang xử lý...
              </>
            ) : (
              <span>Đặt lại mật khẩu</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
