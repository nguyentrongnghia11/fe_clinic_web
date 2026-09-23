"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProfile } from "../hooks/useProfile";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Camera,
  CircleNotch,
  CaretLeft,
  UserCircle,
  Briefcase,
  ShieldCheck,
  Article,
  FacebookLogo,
  VideoCamera,
} from "@phosphor-icons/react";

const ROLE_OPTIONS = [
  { value: "personal", label: "Cá nhân", icon: UserCircle, desc: "Tôi mua/bán bất động sản cho mục đích cá nhân" },
  { value: "agent", label: "Môi giới", icon: Briefcase, desc: "Tôi là người môi giới bất động sản chuyên nghiệp" },
  { value: "broker", label: "Chủ sàn", icon: ShieldCheck, desc: "Tôi sở hữu hoặc quản lý sàn giao dịch BĐS" },
];

export const ProfileEdit: React.FC = () => {
  const router = useRouter();
  const { user, loading, updating, updateProfile, updateAvatar } = useProfile();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    birthday: "",
    gender: "other" as "male" | "female" | "other",
    role: "personal" as "personal" | "agent" | "broker",
    bio: "",
    socialLinks: {
      facebook: "",
      zalo: "",
      youtube: "",
    },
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
        gender: user.gender || "other",
        role: (user.role as "personal" | "agent" | "broker") || "personal",
        bio: user.bio || "",
        socialLinks: {
          facebook: user.socialLinks?.facebook || "",
          zalo: user.socialLinks?.zalo || "",
          youtube: user.socialLinks?.youtube || "",
        },
      });
    }
  }, [user]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    if (name.startsWith("socialLinks.")) {
      const key = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        socialLinks: { ...prev.socialLinks, [key]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleRoleSelect = (role: "personal" | "agent" | "broker") => {
    setFormData((prev) => ({ ...prev, role }));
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
      role: formData.role,
      bio: formData.bio,
      socialLinks: formData.socialLinks,
    });

    if (success) {
      setTimeout(() => {
        window.location.href = "/profile";
      }, 1000);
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
    "w-full px-4 py-3 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-400 transition-colors";
  const labelClass = "block text-sm font-semibold text-gray-700 mb-2";
  const errorClass = "text-xs text-red-500 mt-1";

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent("/profile/edit")}`);
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 animate-pulse motion-reduce:animate-none">
        <div className="h-6 bg-gray-200 rounded w-40 mb-8" />
        <div className="flex items-center gap-4 mb-8">
          <div className="w-20 h-20 rounded-full bg-gray-200" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-32" />
            <div className="h-3 bg-gray-200 rounded w-40" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 bg-gray-100 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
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

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Chỉnh sửa hồ sơ
        </h2>
        <p className="text-gray-500 text-sm mb-8">
          Cập nhật thông tin cá nhân của bạn
        </p>

        {/* Avatar Section */}
        <div className="flex items-center mb-8 pb-8 border-b border-gray-100">
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 ring-4 ring-gray-50 shadow-lg">
              {user?.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.fullName || "Avatar"}
                  width={96}
                  height={96}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-bold bg-gold-50 text-gold-500">
                  {user?.fullName?.[0]?.toUpperCase() || "U"}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleAvatarClick}
              aria-label="Đổi ảnh đại diện"
              className="absolute -bottom-2 -right-2 bg-gold-500 text-white p-2 rounded-full shadow-lg hover:bg-gold-600 transition-colors"
            >
              <Camera weight="fill" size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div className="ml-5">
            <h3 className="font-bold text-gray-900 text-lg">
              {user?.fullName || "Chưa cập nhật"}
            </h3>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <button
              type="button"
              onClick={handleAvatarClick}
              className="text-gold-500 text-sm font-medium hover:text-gold-600 transition-colors mt-1"
            >
              Đổi ảnh đại diện
            </button>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Selection */}
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-2">
                <Briefcase weight="bold" size={16} className="text-gold-500" />
                Vai trò của bạn
              </span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ROLE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isSelected = formData.role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleRoleSelect(option.value as "personal" | "agent" | "broker")}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      isSelected
                        ? "border-gold-400 bg-gold-50"
                        : "border-gray-100 bg-white hover:border-gray-200"
                    }`}
                  >
                    <Icon
                      weight={isSelected ? "fill" : "regular"}
                      size={24}
                      className={`mb-2 ${isSelected ? "text-gold-500" : "text-gray-400"}`}
                    />
                    <p className={`font-semibold text-sm ${isSelected ? "text-gold-700" : "text-gray-700"}`}>
                      {option.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{option.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Họ và tên *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className={`${inputClass} ${errors.fullName ? "border-red-400 focus:border-red-400 focus:ring-red-500/30" : ""}`}
                placeholder="Nhập họ và tên"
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
                className={`${inputClass} ${errors.phone ? "border-red-400 focus:border-red-400 focus:ring-red-500/30" : ""}`}
                placeholder="Nhập số điện thoại"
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

            <div className="md:col-span-2">
              <label className={labelClass}>Địa chỉ</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className={inputClass}
                placeholder="Nhập địa chỉ của bạn"
              />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-2">
                <Article weight="bold" size={16} className="text-gold-500" />
                Giới thiệu bản thân
              </span>
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              rows={4}
              className={inputClass}
              placeholder="Viết vài dòng giới thiệu về bạn, kinh nghiệm trong lĩnh vực bất động sản..."
            />
            <p className="text-xs text-gray-400 mt-1">
              {formData.bio.length}/500 ký tự
            </p>
          </div>

          {/* Social Links */}
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-2">
                <FacebookLogo weight="bold" size={16} className="text-gold-500" />
                Liên kết mạng xã hội
              </span>
            </label>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <FacebookLogo weight="fill" size={18} className="text-blue-600" />
                </div>
                <input
                  type="url"
                  name="socialLinks.facebook"
                  value={formData.socialLinks.facebook}
                  onChange={handleInputChange}
                  className={inputClass}
                  placeholder="https://facebook.com/yourprofile"
                />
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <span className="text-blue-600 font-bold text-sm">Zalo</span>
                </div>
                <input
                  type="text"
                  name="socialLinks.zalo"
                  value={formData.socialLinks.zalo}
                  onChange={handleInputChange}
                  className={inputClass}
                  placeholder="ID Zalo của bạn (số điện thoại)"
                />
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                  <VideoCamera weight="fill" size={18} className="text-red-600" />
                </div>
                <input
                  type="url"
                  name="socialLinks.youtube"
                  value={formData.socialLinks.youtube}
                  onChange={handleInputChange}
                  className={inputClass}
                  placeholder="https://youtube.com/@yourchannel"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Link
              href="/profile"
              className="px-6 py-3 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Hủy
            </Link>
            <button
              type="submit"
              disabled={updating}
              className="bg-gold-500 text-white px-8 py-3 rounded-lg text-sm font-semibold hover:bg-gold-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {updating && (
                <CircleNotch
                  className="animate-spin motion-reduce:animate-none"
                  size={18}
                />
              )}
              {updating ? "Đang cập nhật..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
