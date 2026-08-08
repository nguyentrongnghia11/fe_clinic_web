"use client";

import { useState, useEffect, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthLayout from "../../common/components/AuthLayout";
import {
  resendOtpAction,
  verifyOtpAction,
} from "../actions/auth.actions";

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${sec < 10 ? "0" : ""}${sec}`;
}

const VerifyEmailForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    const storedTime = localStorage.getItem("verificationTimeLeft");
    if (storedTime && parseInt(storedTime, 10) > 0) {
      setTimeLeft(parseInt(storedTime, 10));
    } else {
      setTimeLeft(60);
      localStorage.setItem("verificationTimeLeft", "60");
    }
  }, []);

  useEffect(() => {
    const storedEmail = localStorage.getItem("verificationEmail");
    if (storedEmail) {
      setEmail(storedEmail);
    } else {
      router.push("/register");
    }
  }, [router]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          localStorage.setItem("verificationTimeLeft", "0");
          return 0;
        }
        const newTime = prev - 1;
        localStorage.setItem("verificationTimeLeft", newTime.toString());
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleChangeCode = (e: ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    raw = raw.replace(/\D/g, "");
    if (raw.length > 6) {
      raw = raw.slice(0, 6);
    }
    setVerificationCode(raw);
  };

  const handleResendCode = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await resendOtpAction(email);
      if (!result.success) throw new Error(result.error);
      setTimeLeft(60);
      localStorage.setItem("verificationTimeLeft", "60");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Không thể gửi lại mã.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await verifyOtpAction({ email, otp: verificationCode });
      if (!result.success) throw new Error(result.error);
      localStorage.removeItem("verificationEmail");
      localStorage.removeItem("verificationTimeLeft");
      router.push("/login");
    } catch (err: unknown) {
      console.error("Lỗi xác thực email:", err);
      setVerificationCode("");
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Mã xác thực không chính xác, vui lòng thử lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Xác thực Email"
      subtitle="Nhập mã xác thực đã được gửi đến email của bạn"
      showDecorations={false}
    >
      <div className="animate-fade-in">
        {/* Icon */}
        <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-7 h-7 text-brand"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
            />
          </svg>
        </div>

        {/* Email info */}
        <div className="bg-green-50 rounded-xl p-3 mb-5 text-center">
          <p className="text-xs text-neutral-500 mb-1">Mã xác thực đã được gửi đến</p>
          <p className="text-sm font-semibold text-brand">{email}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Code input */}
          <div>
            <label
              htmlFor="code"
              className="block text-sm font-semibold text-neutral-700 mb-1.5"
            >
              Mã xác thực <span className="text-red-500">*</span>
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              placeholder="_ _ _ _ _ _"
              value={verificationCode}
              onChange={handleChangeCode}
              maxLength={6}
              required
              className={`admin-input text-center tracking-[0.5em] text-lg font-semibold ${
                error ? "border-red-400 focus:ring-red-400 focus:border-red-400" : ""
              }`}
            />
            {error && (
              <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </p>
            )}
          </div>

          {/* Timer & Resend */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <svg
                className={`w-4 h-4 ${timeLeft > 0 ? "text-neutral-400" : "text-red-400"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className={`text-sm font-medium ${timeLeft > 0 ? "text-neutral-500" : "text-red-500"}`}>
                {timeLeft > 0 ? formatTime(timeLeft) : "Hết hạn"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResendCode}
              disabled={timeLeft > 0 || loading}
              className={`text-sm font-medium transition-colors ${
                timeLeft > 0
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-brand hover:text-primary-700"
              }`}
            >
              {loading ? "Đang gửi..." : timeLeft > 0 ? "Gửi lại mã" : "Gửi lại mã"}
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || verificationCode.length !== 6}
            className="w-full py-3 rounded-xl text-white font-semibold text-sm shadow-navy transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-brand hover:bg-primary-700 active:scale-[0.99] flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Đang xác thực...
              </>
            ) : (
              <>
                <span>Xác thực</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-primary-700 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
              />
            </svg>
            Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerifyEmailForm;
