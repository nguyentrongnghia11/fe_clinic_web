"use client";

import { useState, useEffect, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { resendOtpAction, verifyOtpAction } from "../actions/auth.actions";
import AuthBrandPanel from "./AuthBrandPanel";
import { Mail, Clock, CheckCircle2, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";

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
  const [formMessage, setFormMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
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
      const result = await resendOtpAction(email);
      if (!result.success) throw new Error(result.error);
      setTimeLeft(60);
      localStorage.setItem("verificationTimeLeft", "60");
      setFormMessage({ type: "success", text: "Đã gửi lại mã xác thực mới đến email của bạn." });
    } catch (err: unknown) {
      setFormMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Không thể gửi lại mã.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await verifyOtpAction({ email, otp: verificationCode });
      if (!result.success) throw new Error(result.error);
      localStorage.removeItem("verificationEmail");
      localStorage.removeItem("verificationTimeLeft");
      setFormMessage({ type: "success", text: "Xác thực thành công! Đang chuyển hướng..." });
      router.push("/login");
    } catch (err: unknown) {
      setVerificationCode("");
      setFormMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Mã xác thực không chính xác, vui lòng thử lại.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-start md:items-center justify-center bg-white md:bg-neutral-100/70 px-0 md:px-4 py-0 md:py-6">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[850px] bg-white rounded-none md:rounded-lg shadow-none md:shadow-xl border-0 md:border md:border-neutral-200/80 overflow-hidden flex flex-col md:flex-row md:my-auto"
      >
        {/* Left Side: Brand Panel */}
        <AuthBrandPanel />

        {/* Right Side: Verify Email Form */}
        <div className="w-full md:w-1/2 px-6 pt-14 pb-8 md:px-9 md:pt-14 md:pb-9 flex flex-col justify-center bg-white self-stretch">
          <div className="w-full max-w-[360px] mx-auto relative">
            {formMessage && (
              <div
                role={formMessage.type === "error" ? "alert" : "status"}
                aria-live="polite"
                className={`absolute -top-11 left-0 right-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-opacity duration-150 ${
                  loading ? "opacity-50" : "opacity-100"
                } ${
                  formMessage.type === "error"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-green-200 bg-green-50 text-green-700"
                }`}
              >
                {formMessage.text}
              </div>
            )}

            {/* Mobile Branding */}
            <div className="md:hidden flex items-center justify-center mb-6">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-20 w-auto object-contain" />
            </div>

            <div className="mb-4">
              <h1 className="text-xl lg:text-2xl font-bold text-neutral-800 mb-1 tracking-tight">
                Xác thực Email
              </h1>
              <p className="text-xs text-neutral-500">
                Nhập mã xác thực 6 chữ số đã được gửi đến email của bạn.
              </p>
            </div>

            {/* Email nhận mã */}
            <div className="flex items-center gap-2.5 rounded-lg border border-brand/25 bg-brand/5 px-3.5 py-2.5 mb-4">
              <Mail className="w-4 h-4 text-brand shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] text-neutral-500 leading-tight">Mã xác thực đã gửi đến</p>
                <p className="text-xs font-semibold text-[#196f2d] truncate">{email}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="code"
                  className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1.5"
                >
                  Mã xác thực
                </label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    id="code"
                    type="text"
                    inputMode="numeric"
                    placeholder="______"
                    value={verificationCode}
                    onChange={handleChangeCode}
                    maxLength={6}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50/50 border border-neutral-200 rounded-lg text-center tracking-[0.45em] text-base font-semibold text-neutral-800 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus-visible:outline-none transition-colors duration-200"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <Clock className={`w-3.5 h-3.5 ${timeLeft > 0 ? "text-neutral-400" : "text-red-500"}`} />
                  <span className={`font-medium ${timeLeft > 0 ? "text-neutral-500" : "text-red-500"}`}>
                    {timeLeft > 0 ? `Hết hạn sau ${formatTime(timeLeft)}` : "Mã đã hết hạn"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={timeLeft > 0 || loading}
                  className={`font-semibold transition-colors ${
                    timeLeft > 0 || loading
                      ? "text-neutral-300 cursor-not-allowed"
                      : "text-brand hover:text-[#218838] hover:underline cursor-pointer"
                  }`}
                >
                  {loading ? "Đang gửi..." : "Gửi lại mã"}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || verificationCode.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand hover:bg-[#218838] text-white font-semibold text-sm rounded-lg border border-brand shadow-2xs active:bg-brand-dark transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Đang xác thực...</span>
                  </>
                ) : (
                  <>
                    <span>Xác thực</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="text-center pt-4 mt-5 border-t border-neutral-100">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-[#218838] hover:underline transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại đăng nhập</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyEmailForm;
