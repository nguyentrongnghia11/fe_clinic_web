"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { ArrowLeft, Lock, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { UserService } from "../services/user.service";
import { toast } from "react-hot-toast";

export const ChangePassword: React.FC = () => {
  const router = useRouter();
  const { isAuthenticated, isInitializing } = useAuth();
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent("/profile/change-password")}`);
    }
  }, [isInitializing, isAuthenticated, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const toggleShowPassword = (field: "current" | "new" | "confirm") => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = "Vui lòng nhập mật khẩu hiện tại";
    }

    if (!formData.newPassword) {
      newErrors.newPassword = "Vui lòng nhập mật khẩu mới";
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = "Mật khẩu mới phải có ít nhất 6 ký tự";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu mới";
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    if (formData.currentPassword === formData.newPassword) {
      newErrors.newPassword = "Mật khẩu mới phải khác mật khẩu hiện tại";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      await UserService.changePassword(formData.currentPassword, formData.newPassword);
      toast.success("Đổi mật khẩu thành công!");
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setTimeout(() => {
        router.push("/profile");
      }, 1000);
    } catch (error: any) {
      const message = error?.response?.data?.message || "Không thể đổi mật khẩu. Vui lòng thử lại.";
      toast.error(message);
      if (message.includes("current") || message.includes("hiện tại")) {
        setErrors({ currentPassword: message });
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1.5";
  const errorClass = "text-xs text-rose-600 mt-1";

  const PasswordInput = ({
    name,
    label,
    placeholder,
    value,
    showToggle = true,
  }: {
    name: "currentPassword" | "newPassword" | "confirmPassword";
    label: string;
    placeholder: string;
    value: string;
    showToggle?: boolean;
  }) => {
    const isCurrent = name === "currentPassword";
    const isNew = name === "newPassword";
    const showField = isCurrent ? showPasswords.current : isNew ? showPasswords.new : showPasswords.confirm;
    const toggleField = isCurrent ? "current" : isNew ? "new" : "confirm";

    return (
      <div>
        <label className={labelClass}>{label}</label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Lock className="w-4 h-4" />
          </div>
          <input
            type={showField ? "text" : "password"}
            name={name}
            value={value}
            onChange={handleChange}
            className={`${inputClass} ${errors[name] ? "border-rose-400 focus:border-rose-400" : ""} pl-10 pr-10`}
            placeholder={placeholder}
          />
          {showToggle && (
            <button
              type="button"
              onClick={() => toggleShowPassword(toggleField)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              {showField ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
        </div>
        {errors[name] && <p className={errorClass}>{errors[name]}</p>}
      </div>
    );
  };

  return (
    <div className="max-w-lg mx-auto px-1 sm:px-0">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 sm:p-8"
      >
        <Link
          href="/profile"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-emerald-700 hover:underline mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Hồ sơ cá nhân</span>
        </Link>

        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Đổi mật khẩu</h1>
            <p className="text-slate-500 text-xs sm:text-sm">Cập nhật mật khẩu để bảo vệ tài khoản VitaCare</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            name="currentPassword"
            label="Mật khẩu hiện tại"
            placeholder="Nhập mật khẩu hiện tại"
            value={formData.currentPassword}
          />

          <PasswordInput
            name="newPassword"
            label="Mật khẩu mới"
            placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
            value={formData.newPassword}
          />

          <PasswordInput
            name="confirmPassword"
            label="Xác nhận mật khẩu mới"
            placeholder="Nhập lại mật khẩu mới"
            value={formData.confirmPassword}
          />

          {/* Password Strength Indicator */}
          {formData.newPassword && (
            <div className="space-y-1.5 pt-1">
              <div className="flex gap-1.5">
                {[1, 2, 3].map((level) => {
                  const strength =
                    formData.newPassword.length >= 6 && formData.newPassword.length < 8
                      ? 1
                      : formData.newPassword.length >= 8 && !/[A-Z]/.test(formData.newPassword)
                        ? 2
                        : formData.newPassword.length >= 8 && /[A-Z]/.test(formData.newPassword) && !/[0-9]/.test(formData.newPassword)
                          ? 2
                          : formData.newPassword.length >= 8 && /[A-Z]/.test(formData.newPassword) && /[0-9]/.test(formData.newPassword)
                            ? 3
                            : 0;
                  return (
                    <div
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        level <= strength
                          ? strength === 1
                            ? "bg-rose-500"
                            : strength === 2
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                          : "bg-slate-200"
                      }`}
                    />
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400">
                Độ mạnh:{" "}
                <span
                  className={
                    formData.newPassword.length < 6
                      ? "text-rose-600 font-semibold"
                      : formData.newPassword.length < 8
                        ? "text-amber-600 font-semibold"
                        : "text-emerald-600 font-semibold"
                  }
                >
                  {formData.newPassword.length < 6
                    ? "Yếu"
                    : formData.newPassword.length < 8
                      ? "Trung bình"
                      : "Mạnh"}
                </span>
              </p>
            </div>
          )}

          <div className="pt-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-700 text-white py-2.5 rounded-lg text-xs sm:text-sm font-semibold hover:bg-emerald-800 shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? "Đang xử lý..." : "Cập nhật mật khẩu"}</span>
            </button>
          </div>
        </form>

        <div className="mt-5 p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-100">
          <p className="text-xs text-emerald-900 leading-relaxed">
            <strong className="font-semibold">Mẹo bảo mật:</strong> Sử dụng mật khẩu mạnh với ít nhất 8 ký tự, kết hợp chữ in hoa, chữ thường và chữ số để tối ưu độ an toàn cho hồ sơ y tế.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
