"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProfile } from "../hooks/useProfile";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Camera,
  Loader2,
  ArrowLeft,
  User,
  Phone,
  Calendar,
  MapPin,
  FileText,
  AlertCircle,
} from "lucide-react";

export const ProfileEdit: React.FC = () => {
  const router = useRouter();
  const { user, loading, updating, updateProfile, updateAvatar } = useProfile();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    birthday: "",
    gender: "other" as "male" | "female" | "other",
    bio: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        phone: user.phone || "",
        address: user.address || "",
        birthday: user.birthday || "",
        gender: (user.gender as "male" | "female" | "other") || "other",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Vui lòng nhập họ và tên";
    }
    if (formData.phone && !/^[0-9]{10,11}$/.test(formData.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Số điện thoại không hợp lệ";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const success = await updateProfile({
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      birthday: formData.birthday,
      gender: formData.gender,
      bio: formData.bio,
    });

    if (success) {
      setTimeout(() => {
        router.push("/profile");
      }, 800);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await updateAvatar(file);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors bg-white";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1.5";
  const errorClass = "text-xs text-rose-600 mt-1";

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent("/profile/edit")}`);
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xs border border-slate-200 p-6 sm:p-8 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-40 mb-8" />
        <div className="flex items-center gap-4 mb-8">
          <div className="w-20 h-20 rounded-full bg-slate-200" />
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-32" />
            <div className="h-3 bg-slate-200 rounded w-40" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 bg-slate-100 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-0">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 sm:p-8"
      >
        <Link
          href="/profile"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-emerald-700 hover:underline mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Hồ sơ cá nhân</span>
        </Link>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">
          Chỉnh sửa hồ sơ
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm mb-6">
          Cập nhật thông tin bệnh nhân dùng khi đăng ký khám tại VitaCare
        </p>

        {/* Avatar Section */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
          <div className="relative shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 shadow-2xs">
              {user?.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.fullName || "Avatar"}
                  width={96}
                  height={96}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl sm:text-3xl font-bold bg-emerald-50 text-emerald-700">
                  {user?.fullName?.[0]?.toUpperCase() || "BN"}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleAvatarClick}
              aria-label="Đổi ảnh đại diện"
              className="absolute -bottom-1 -right-1 bg-emerald-700 text-white p-2 rounded-full shadow-md hover:bg-emerald-800 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-slate-900 text-base sm:text-lg truncate">
              {user?.fullName || "Chưa cập nhật"}
            </h2>
            <p className="text-slate-500 text-xs truncate">{user?.email}</p>
            <button
              type="button"
              onClick={handleAvatarClick}
              className="text-emerald-700 text-xs font-semibold hover:underline mt-1.5 cursor-pointer block"
            >
              Đổi ảnh đại diện
            </button>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Họ và tên *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className={`${inputClass} ${errors.fullName ? "border-rose-400 focus:border-rose-400" : ""}`}
                placeholder="Nhập họ và tên đầy đủ"
              />
              {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}
            </div>

            <div>
              <label className={labelClass}>Số điện thoại</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`${inputClass} ${errors.phone ? "border-rose-400 focus:border-rose-400" : ""}`}
                placeholder="Ví dụ: 0912345678"
              />
              {errors.phone && <p className={errorClass}>{errors.phone}</p>}
            </div>

            <div>
              <label className={labelClass}>Ngày sinh</label>
              <input
                type="date"
                name="birthday"
                value={formData.birthday}
                onChange={handleInputChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Giới tính</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className={inputClass}
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Địa chỉ thường trú</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className={inputClass}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..."
              />
            </div>
          </div>

          {/* Ghi chú sức khỏe / Bio */}
          <div>
            <label className={labelClass}>Ghi chú sức khỏe / Tiền sử cơ bản</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              rows={3}
              className={inputClass}
              placeholder="Ví dụ: Dị ứng penicillin, huyết áp cao nhẹ, nhóm máu O..."
            />
            <p className="text-[11px] text-slate-400 mt-1">
              {formData.bio.length}/500 ký tự
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 border-t border-slate-100">
            <Link
              href="/profile"
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 text-center transition cursor-pointer"
            >
              Hủy
            </Link>
            <button
              type="submit"
              disabled={updating}
              className="w-full sm:w-auto bg-emerald-700 text-white px-6 py-2.5 rounded-lg text-xs sm:text-sm font-semibold hover:bg-emerald-800 shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {updating && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{updating ? "Đang lưu..." : "Lưu thay đổi"}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
