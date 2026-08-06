"use client";

import React from "react";
import { useProfile } from "../hooks/useProfile";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MyApplications } from "./MyApplications";
import {
  FaPhone,
  FaMapMarkerAlt,
  FaFacebookF,
  FaYoutube,
} from "react-icons/fa";
import {
  PencilSimple,
  Cake,
  GenderMale,
  GenderFemale,
  GenderNeuter,
  Briefcase,
  UserCircle,
  ShieldCheck,
  Article,
} from "@phosphor-icons/react";

const GENDER_ICON: Record<string, React.ElementType> = {
  male: GenderMale,
  female: GenderFemale,
};

const ROLE_ICON: Record<string, React.ElementType> = {
  personal: UserCircle,
  agent: Briefcase,
  broker: ShieldCheck,
};

const InfoRow = ({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href?: string;
}) => {
  const content = (
    <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-4 hover:bg-gray-100/50 transition-colors">
      <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center shrink-0">
        <Icon weight="fill" className="text-gold-500 text-base" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
        <p
          className={`text-sm font-medium truncate ${
            value === "Chưa cập nhật"
              ? "text-gray-400 italic font-normal"
              : "text-gray-800"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        {content}
      </a>
    );
  }
  return content;
};

const ProfileSkeleton = () => (
  <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-pulse motion-reduce:animate-none">
    <div className="h-32 bg-gradient-to-r from-gold-400/20 to-amber-400/20" />
    <div className="px-8 pb-8">
      <div className="-mt-14 mb-6 flex items-end gap-4">
        <div className="w-28 h-28 rounded-2xl bg-gray-200 ring-4 ring-white shadow-lg" />
        <div className="flex-1 pb-2">
          <div className="h-6 bg-gray-200 rounded w-48 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-32" />
        </div>
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 bg-gray-100 rounded-xl" />
        ))}
      </div>
    </div>
  </div>
);

const Profile: React.FC = () => {
  const { user, loading } = useProfile();

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">Không tìm thấy thông tin người dùng.</p>
      </div>
    );
  }

  const genderLabel =
    user.gender === "male" ? "Nam" : user.gender === "female" ? "Nữ" : "Khác";
  const GenderIcon = GENDER_ICON[user.gender || ""] || GenderNeuter;
  const RoleIcon = ROLE_ICON[user.role || "personal"] || UserCircle;
  const roleLabel =
    user.role === "personal"
      ? "Cá nhân"
      : user.role === "agent"
        ? "Môi giới"
        : user.role === "broker"
          ? "Chủ sàn"
          : "Cá nhân";

  const roleBadgeColors: Record<string, string> = {
    personal: "bg-blue-100 text-blue-700",
    agent: "bg-purple-100 text-purple-700",
    broker: "bg-gold-100 text-gold-700",
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Main Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6"
      >
        {/* Banner */}
        <div className="relative h-32 bg-gradient-to-r from-gold-400/30 via-gold-500/20 to-amber-400/30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(201,162,39,0.3)_1px,transparent_0)] [background-size:24px_24px]" />
          <Link
            href="/profile/edit"
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-4 py-2 bg-white/90 backdrop-blur-sm text-gold-600 text-sm font-semibold rounded-full shadow-md hover:bg-white hover:shadow-lg transition-all duration-200"
          >
            <PencilSimple weight="bold" size={14} />
            Chỉnh sửa
          </Link>
        </div>

        <div className="px-8 pb-8">
          {/* Avatar & Basic Info */}
          <div className="-mt-14 mb-6 flex flex-col sm:flex-row items-center sm:items-end gap-4">
            <div className="w-28 h-28 rounded-2xl overflow-hidden bg-gray-100 ring-4 ring-white shadow-xl">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt="Avatar"
                  width={112}
                  height={112}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gold-500 bg-gold-50">
                  <span>{user.fullName?.charAt(0)?.toUpperCase() || "?"}</span>
                </div>
              )}
            </div>
            <div className="flex-1 text-center sm:text-left pb-2">
              <div className="flex flex-col sm:flex-row items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {user.fullName || "Chưa cập nhật tên"}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    roleBadgeColors[user.role || "personal"]
                  }`}
                >
                  <RoleIcon weight="fill" size={12} />
                  {roleLabel}
                </span>
              </div>
              <p className="text-gray-500 text-sm">{user.email}</p>
            </div>
          </div>

          {/* Bio */}
          {user.bio && (
            <div className="mb-6 p-4 bg-gold-50/50 rounded-xl border border-gold-100">
              <div className="flex items-start gap-3">
                <Article
                  weight="fill"
                  className="text-gold-500 shrink-0 mt-0.5"
                  size={18}
                />
                <p className="text-sm text-gray-600 leading-relaxed">
                  {user.bio}
                </p>
              </div>
            </div>
          )}

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InfoRow
              icon={FaPhone}
              label="Số điện thoại"
              value={user.phone || "Chưa cập nhật"}
            />
            <InfoRow
              icon={FaMapMarkerAlt}
              label="Địa chỉ"
              value={user.address || "Chưa cập nhật"}
            />
            <InfoRow
              icon={Cake}
              label="Ngày sinh"
              value={user.birthday || "Chưa cập nhật"}
            />
            <InfoRow icon={GenderIcon} label="Giới tính" value={genderLabel} />
          </div>

          {/* Social Links */}
          {user.socialLinks && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Liên kết mạng xã hội
              </h3>
              <div className="flex flex-wrap gap-3">
                {user.socialLinks.facebook && (
                  <a
                    href={user.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors"
                  >
                    <FaFacebookF size={14} />
                    Facebook
                  </a>
                )}
                {user.socialLinks.zalo && (
                  <a
                    href={`https://zalo.me/${user.socialLinks.zalo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors"
                  >
                    <span className="text-xs font-bold">Zalo</span>
                    Zalo
                  </a>
                )}
                {user.socialLinks.youtube && (
                  <a
                    href={user.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-full text-sm font-medium hover:bg-red-100 transition-colors"
                  >
                    <FaYoutube size={14} />
                    YouTube
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Hồ sơ ứng tuyển */}
      <MyApplications />

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <Link
          href="/profile/edit"
          className="bg-white rounded-xl p-5 border border-gray-100 hover:border-gold-200 hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center group-hover:bg-gold-500/20 transition-colors">
              <PencilSimple weight="fill" className="text-gold-500" size={22} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Chỉnh sửa hồ sơ</h4>
              <p className="text-xs text-gray-400">
                Cập nhật thông tin cá nhân
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/profile/change-password"
          className="bg-white rounded-xl p-5 border border-gray-100 hover:border-gold-200 hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
              <ShieldCheck weight="fill" className="text-green-500" size={22} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Đổi mật khẩu</h4>
              <p className="text-xs text-gray-400">Bảo mật tài khoản</p>
            </div>
          </div>
        </Link>

        <Link
          href="/profile/transactions"
          className="bg-white rounded-xl p-5 border border-gray-100 hover:border-gold-200 hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
              <Article weight="fill" className="text-purple-500" size={22} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Lịch sử giao dịch</h4>
              <p className="text-xs text-gray-400">Xem các tin đã đăng</p>
            </div>
          </div>
        </Link>
      </motion.div>
    </div>
  );
};

export default Profile;
