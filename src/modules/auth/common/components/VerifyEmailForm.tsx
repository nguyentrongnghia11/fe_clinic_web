"use client";

import { useState, useEffect, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthLayout from "../../common/components/AuthLayout";
import { resendOtpAction, verifyOtpAction } from "../actions/auth.actions";
import { Mail, AlertCircle, Clock, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";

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
    let raw = e.target.value.replace(/\D/g, "");
    if (raw.length > 6) raw = raw.slice(0, 6);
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
      setVerificationCode("");
      setError(err instanceof Error ? err.message : "Mã xác thực không chính xác, vui lòng thử lại.");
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
        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Mail className="w-7 h-7 text-emerald-700" />
        </div>

        <div className="bg-emerald-50 rounded-lg p-3 mb-5 text-center">
          <p className="text-xs text-neutral-500 mb-1">Mã xác thực đã được gửi đến</p>
          <p className="text-sm font-semibold text-emerald-700">{email}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="code" className="block text-sm font-semibold text-neutral-700 mb-1.5">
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
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Clock className={`w-4 h-4 ${timeLeft > 0 ? "text-neutral-400" : "text-red-400"}`} />
              <span className={`text-sm font-medium ${timeLeft > 0 ? "text-neutral-500" : "text-red-500"}`}>
                {timeLeft > 0 ? formatTime(timeLeft) : "Hết hạn"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResendCode}
              disabled={timeLeft > 0 || loading}
              className={`text-sm font-medium transition-colors cursor-pointer ${
                timeLeft > 0
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-emerald-700 hover:text-emerald-800"
              }`}
            >
              {loading ? "Đang gửi..." : "Gửi lại mã"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || verificationCode.length !== 6}
            className="w-full py-3 rounded-lg text-white font-semibold text-sm shadow-navy transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang xác thực...
              </>
            ) : (
              <>
                <span>Xác thực</span>
                <CheckCircle2 className="w-4 h-4" />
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

export default VerifyEmailForm;
