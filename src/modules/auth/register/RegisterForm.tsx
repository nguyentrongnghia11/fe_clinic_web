"use client";
import { useState } from "react";
import type React from "react";

import { checkEmailAction, registerAction } from "../common/actions/auth.actions";
import validator from "validator";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { EnvelopeSimple, Phone, Lock, Eye, EyeSlash, User, GoogleLogo, FirstAid, ShieldCheck, Clock, ArrowRight } from "@phosphor-icons/react";
import { initiateGoogleLogin } from "../common/services/authService";

const RegisterForm = () => {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [validationError, setValidationError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isValidEmailFormat = (email: string): boolean => {
    const atIndex = email.indexOf("@");
    if (atIndex === -1) return false;
    const domainPart = email.slice(atIndex + 1);
    return domainPart.includes(".");
  };

  const checkEmail = async (value: string) => {
    try {
      const result = await checkEmailAction(value);
      if (!result.success) throw new Error(result.error);
      setEmailError(result.data.isValid ? "" : "Email đã được sử dụng.");
    } catch (err) {
      setEmailError("Lỗi kiểm tra email. Vui lòng thử lại.");
      console.error("Lỗi kiểm tra email:", err);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setEmailError("");
  };

  const handleEmailBlur = () => {
    if (!email) return;
    if (!isValidEmailFormat(email)) {
      setEmailError("Email không hợp lệ");
      return;
    }
    checkEmail(email);
  };

  const validateForm = (): boolean => {
    if (!fullName.trim()) {
      setValidationError("Vui lòng nhập họ và tên.");
      return false;
    }
    if (!email) {
      setValidationError("Vui lòng nhập email.");
      return false;
    }
    if (!isValidEmailFormat(email)) {
      setValidationError("Email không hợp lệ");
      return false;
    }
    if (emailError) {
      setValidationError(emailError);
      return false;
    }
    if (!phone.trim()) {
      setValidationError("Vui lòng nhập số điện thoại.");
      return false;
    }
    if (!validator.isLength(password, { min: 8 })) {
      setValidationError("Mật khẩu phải có ít nhất 8 ký tự.");
      return false;
    }
    if (!validator.equals(password, confirmPassword)) {
      setValidationError("Mật khẩu xác nhận không khớp.");
      return false;
    }
    setValidationError("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError("");
      const result = await registerAction({ email, password, fullName });
      if (!result.success) throw new Error(result.error);
      localStorage.setItem("verificationEmail", email.trim().toLowerCase());
      localStorage.setItem("verificationTimeLeft", "60");
      router.push("/verify-email");
    } catch (err) {
      console.error("Registration error:", err);
      setError(err instanceof Error ? err.message : "Đăng ký thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    initiateGoogleLogin();
  };

  return (
    <div className="h-screen w-full flex items-center justify-center bg-neutral-50 px-4 py-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[800px] bg-white rounded-3xl shadow-luxury border border-neutral-200/50 overflow-hidden flex flex-col md:flex-row my-auto"
      >
        {/* Left Side: Graphic/Info (Desktop Only) */}
        <div className="hidden md:flex md:w-1/2 bg-neutral-100 p-6 lg:p-8 flex-col justify-between relative overflow-hidden self-stretch">
          <div className="z-10">
            <div className="mb-4 flex items-center">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-10 w-auto object-contain" />
            </div>
            <p className="font-sans text-xs lg:text-sm text-neutral-600 mb-5 leading-relaxed">
              Nền tảng chăm sóc sức khỏe kỹ thuật số và đặt lịch khám bệnh thông minh. Ưu tiên sự tin cậy lâm sàng, hiệu quả hoạt động và sự an tâm của bệnh nhân.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-emerald-100 text-emerald-700 w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" weight="bold" />
                </div>
                <div>
                  <h3 className="text-xs lg:text-sm font-bold text-neutral-800 uppercase tracking-wider mb-0.5">
                    Bảo mật dữ liệu
                  </h3>
                  <p className="text-xs lg:text-sm text-neutral-500 leading-relaxed">
                    Hệ thống đạt chuẩn an toàn y tế quốc tế, bảo vệ thông tin hồ sơ bệnh án tuyệt đối.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-emerald-100 text-emerald-700 w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" weight="bold" />
                </div>
                <div>
                  <h3 className="text-xs lg:text-sm font-bold text-neutral-800 uppercase tracking-wider mb-0.5">
                    Tiết kiệm thời gian
                  </h3>
                  <p className="text-xs lg:text-sm text-neutral-500 leading-relaxed">
                    Đặt lịch khám nhanh chóng, quản lý hồ sơ điện tử tiện lợi từ bất kỳ đâu.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 z-10 text-neutral-500 font-semibold text-xs lg:text-sm flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-emerald-600" />
            Hỗ trợ 24/7: 1900 1234
          </div>

          {/* Decorative background elements */}
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-primary-100/30 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -top-24 -right-24 w-52 h-52 bg-emerald-100/20 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-center bg-white self-stretch">
          <div className="w-full max-w-[330px] mx-auto">
            {/* Mobile Header (Hidden on Desktop) */}
            <div className="md:hidden flex items-center justify-center mb-5">
              <img src="/imgs/logo/logo2.png" alt="VitaCare Logo" className="h-9 w-auto object-contain" />
            </div>

            <div className="mb-4">
              <h2 className="text-xl font-bold text-neutral-800 mb-1">
                Đăng ký tài khoản
              </h2>
              <p className="text-xs text-neutral-500">
                Vui lòng điền thông tin để tạo hồ sơ bệnh nhân điện tử.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Họ và tên */}
              <div>
                <label htmlFor="fullName" className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Họ và tên
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    id="fullName"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Nhập họ và tên đầy đủ"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-12 pr-4 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Số điện thoại */}
              <div>
                <label htmlFor="phone" className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Số điện thoại
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    id="phone"
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    placeholder="09xx xxx xxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-12 pr-4 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Email
                </label>
                <div className="relative">
                  <EnvelopeSimple className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="email@example.com"
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={handleEmailBlur}
                    className={`w-full pl-12 pr-4 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none ${
                      emailError 
                        ? "border-red-400 focus:border-red-400 focus:ring-red-400/10" 
                        : "focus:border-brand focus:ring-brand/10"
                    } transition-all duration-200`}
                    required
                  />
                </div>
                {emailError && (
                  <p className="mt-1 text-[10px] text-red-500">{emailError}</p>
                )}
              </div>

              {/* Mật khẩu */}
              <div>
                <label htmlFor="password" className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Tối thiểu 8 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all duration-200"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-neutral-400 hover:text-neutral-600 focus:outline-none"
                  >
                    {showPassword ? <EyeSlash className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Xác nhận mật khẩu */}
              <div>
                <label htmlFor="confirmPassword" className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Xác nhận mật khẩu
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all duration-200"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-neutral-400 hover:text-neutral-600 focus:outline-none"
                  >
                    {showConfirmPassword ? <EyeSlash className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Điều khoản */}
              <div className="flex items-start pt-1">
                <div className="flex items-center h-5">
                  <input
                    id="terms"
                    type="checkbox"
                    required
                    className="w-4 h-4 rounded border border-neutral-300 checked:bg-brand checked:border-brand focus:ring-2 focus:ring-brand/20 cursor-pointer"
                  />
                </div>
                <div className="ml-2.5 text-xs text-neutral-500 leading-normal">
                  Tôi đồng ý với các <a href="#" className="text-emerald-700 font-bold hover:underline">Điều khoản</a> và <a href="#" className="text-emerald-700 font-bold hover:underline">Chính sách bảo mật</a> của VitaCare.
                </div>
              </div>

              {/* Validation & Auth API errors */}
              {(validationError || error) && (
                <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-100 rounded-md text-[11px] text-red-600">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {validationError || error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !!emailError}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2 bg-brand text-white text-sm font-semibold rounded-md shadow-md hover:bg-primary-700 hover:shadow-lift transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Đang đăng ký...
                  </>
                ) : (
                  <>
                    <span>Đăng ký ngay</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-neutral-200"></div>
              <span className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider">hoặc đăng ký với</span>
              <div className="flex-1 h-px bg-neutral-200"></div>
            </div>

            {/* Google Register */}
            <button
              type="button"
              onClick={handleGoogleRegister}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2 bg-white border border-neutral-200 rounded-md text-neutral-700 font-semibold text-sm hover:bg-neutral-50 hover:border-neutral-300 transition-all duration-200 mb-4"
            >
              <GoogleLogo className="w-4 h-4 text-red-500" />
              Đăng ký với Google
            </button>

            <div className="text-center pt-3.5 border-t border-neutral-200">
              <p className="text-xs text-neutral-500">
                Đã có tài khoản?{" "}
                <Link href="/login" className="font-bold text-brand hover:underline">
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
