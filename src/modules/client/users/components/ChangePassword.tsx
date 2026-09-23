"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { CaretLeft, Lock, Eye, EyeSlash, CircleNotch, ShieldCheck } from "@phosphor-icons/react";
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

  const inputClass = "w-full px-4 py-3 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-400 transition-colors";
  const labelClass = "block text-sm font-semibold text-gray-700 mb-2";
  const errorClass = "text-xs text-red-500 mt-1";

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
    const isConfirm = name === "confirmPassword";
    const showField = isCurrent ? showPasswords.current : isNew ? showPasswords.new : showPasswords.confirm;
    const toggleField = isCurrent ? "current" : isNew ? "new" : "confirm";

    return (
      <div>
        <label className={labelClass}>{label}</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <Lock weight="fill" size={18} />
          </div>
          <input
            type={showField ? "text" : "password"}
            name={name}
            value={value}
            onChange={handleChange}
            className={`${inputClass} ${errors[name] ? "border-red-400 focus:border-red-400 focus:ring-red-500/30" : ""} pl-11 pr-11`}
            placeholder={placeholder}
          />
          {showToggle && (
            <button
              type="button"
              onClick={() => toggleShowPassword(toggleField)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showField ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
        {errors[name] && <p className={errorClass}>{errors[name]}</p>}
      </div>
    );
  };

  return (
    <div className="max-w-lg mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8"
      >
        <Link
          href="/profile"
          className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gold-500 transition-colors mb-6"
        >
          <CaretLeft weight="bold" size={14} />
          Quay lại
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
            <ShieldCheck weight="fill" className="text-green-500" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Đổi mật khẩu</h2>
            <p className="text-gray-500 text-sm">Cập nhật mật khẩu để bảo vệ tài khoản</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
            <div className="space-y-2">
              <div className="flex gap-1">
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
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        level <= strength
                          ? strength === 1
                            ? "bg-red-400"
                            : strength === 2
                              ? "bg-yellow-400"
                              : "bg-green-400"
                          : "bg-gray-200"
                      }`}
                    />
                  );
                })}
              </div>
              <p className="text-xs text-gray-400">
                Độ mạnh:{" "}
                <span
                  className={
                    formData.newPassword.length < 6
                      ? "text-red-500"
                      : formData.newPassword.length < 8
                        ? "text-yellow-500"
                        : "text-green-500"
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

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold-500 text-white py-3 rounded-lg font-semibold hover:bg-gold-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <CircleNotch className="animate-spin" size={20} />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <Lock weight="fill" size={18} />
                  Cập nhật mật khẩu
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-xs text-blue-700">
            <strong>Mẹo bảo mật:</strong> Sử dụng mật khẩu mạnh với ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt. Không sử dụng mật khẩu đã dùng ở nơi khác.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
