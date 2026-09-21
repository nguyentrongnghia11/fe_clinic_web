"use client";
import { useState } from "react";
import { usePasswordReset } from "../common/hooks/usePasswordReset";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthLayout from "../common/components/AuthLayout";
import { Mail, ArrowLeft, ArrowRight, KeyRound, AlertCircle, Loader2 } from "lucide-react";

const ForgotPassword = () => {
  const router = useRouter();
  const { loading, error, requestPasswordReset } = usePasswordReset();
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [emailError, setEmailError] = useState("");

  const isValidEmailFormat = (val: string): boolean => {
    const atIndex = val.indexOf("@");
    if (atIndex === -1) return false;
    return val.slice(atIndex + 1).includes(".");
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setEmailError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setEmailError("Vui lòng nhập email.");
      return;
    }
    if (!isValidEmailFormat(email)) {
      setEmailError("Email không hợp lệ.");
      return;
    }
    try {
      await requestPasswordReset(email, "link");
      setSuccess(true);
    } catch (err) {
      console.error(err);
    }
  };

  if (success) {
    return (
      <AuthLayout
        title="Kiểm tra email của bạn"
        subtitle="Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu"
        showDecorations={false}
      >
        <div className="animate-fade-in text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <Mail className="w-8 h-8 text-emerald-600" />
          </div>
          <p className="text-sm text-neutral-500 mb-2">Một liên kết đặt lại mật khẩu đã được gửi đến:</p>
          <p className="text-sm font-semibold text-emerald-700 mb-6">{email}</p>
          <p className="text-xs text-neutral-400 mb-6">
            Không nhận được email? Kiểm tra thư mục spam hoặc{" "}
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="text-emerald-700 hover:underline font-medium cursor-pointer"
            >
              thử lại
            </button>
            .
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại đăng nhập
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Quên mật khẩu?"
      subtitle="Nhập email của bạn để nhận hướng dẫn đặt lại mật khẩu"
      showDecorations={false}
    >
      <div className="animate-fade-in">
        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <KeyRound className="w-7 h-7 text-emerald-700" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-neutral-700 mb-1.5">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={handleEmailChange}
                placeholder="Nhập email của bạn"
                className={`admin-input pl-10 ${emailError ? "border-red-400 focus:ring-red-400 focus:border-red-400" : ""}`}
              />
            </div>
            {emailError && (
              <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {emailError}
              </p>
            )}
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
            className="w-full py-3 rounded-lg text-white font-semibold text-sm shadow-navy transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang gửi...
              </>
            ) : (
              <>
                <span>Gửi yêu cầu</span>
                <ArrowRight className="w-4 h-4" />
              </>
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

export default ForgotPassword;
