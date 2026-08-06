"use client";
import React from "react";
import TotalPost from "@/modules/admin/statistical/components/TotalPost";
import TotalCategoriesPost from "@/modules/admin/statistical/components/TotalCategoriesPost";
import { MdHome, MdPeople, MdTrendingUp, MdPostAdd, MdCategory, MdApproval, MdSettings } from "react-icons/md";
import Link from "next/link";
import { motion } from "framer-motion";

export default function StatisticalAdminPage() {
  const now = new Date();
  const greeting = now.getHours() < 12 ? "Chào buổi sáng" : now.getHours() < 18 ? "Chào buổi chiều" : "Chào buổi tối";
  const dateStr = now.toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const quickActions = [
    { label: "Bài viết mới", href: "/admin/posts/create", icon: MdPostAdd, color: "brand" },
    { label: "Danh mục", href: "/admin/categories-posts/create", icon: MdCategory, color: "blue" },
    { label: "Bất động sản", href: "/admin/property-posts", icon: MdHome, color: "success" },
    { label: "Duyệt bài", href: "/admin/manager-posts", icon: MdApproval, color: "warning" },
    { label: "Người dùng", href: "/admin/manager-users", icon: MdPeople, color: "purple" },
    { label: "Tiện ích", href: "/admin/amenities", icon: MdSettings, color: "danger" },
  ];

  const colorStyles = {
    brand: "hover:border-gold-300 hover:bg-gold-50 hover:text-gold-700",
    blue: "hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700",
    success: "hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700",
    warning: "hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700",
    purple: "hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700",
    danger: "hover:border-red-300 hover:bg-red-50 hover:text-red-700",
  };

  const iconBgStyles = {
    brand: "bg-gold-100 text-gold-600",
    blue: "bg-blue-100 text-blue-600",
    success: "bg-emerald-100 text-emerald-600",
    warning: "bg-amber-100 text-amber-600",
    purple: "bg-purple-100 text-purple-600",
    danger: "bg-red-100 text-red-600",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-bold text-charcoal-800">
            {greeting} 👋
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">{dateStr}</p>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <TotalPost />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <TotalCategoriesPost />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="luxury-card group flex flex-col"
        >
          <div className="flex items-center gap-4 flex-1">
            <div className="flex-1">
              <span className="badge-gold flex w-fit">
                <MdHome size={12} />
                Bất động sản
              </span>
              <h3 className="text-3xl font-bold text-charcoal-800 mt-2 tabular-nums">
                —
              </h3>
              <p className="text-sm text-neutral-500 mt-0.5">Tin đăng</p>
            </div>
            <div className={`w-14 h-14 rounded-2xl ${iconBgStyles.brand} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
              <MdHome size={24} />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-600 bg-gold-50 px-3 py-1.5 rounded-full">
              <MdTrendingUp size={12} />
              Đang cập nhật
            </span>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="luxury-card group flex flex-col"
        >
          <div className="flex items-center gap-4 flex-1">
            <div className="flex-1">
              <span className="badge-amber flex w-fit">
                <MdPeople size={12} />
                Người dùng
              </span>
              <h3 className="text-3xl font-bold text-charcoal-800 mt-2 tabular-nums">
                —
              </h3>
              <p className="text-sm text-neutral-500 mt-0.5">Thành viên</p>
            </div>
            <div className={`w-14 h-14 rounded-2xl ${iconBgStyles.purple} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
              <MdPeople size={24} />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
              <MdTrendingUp size={12} />
              Đang hoạt động
            </span>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h2 className="text-lg font-semibold text-charcoal-800 mb-4">Thao tác nhanh</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.href}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
            >
              <Link
                href={action.href}
                className={`flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-neutral-200 bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${colorStyles[action.color as keyof typeof colorStyles]}`}
              >
                <div className={`w-12 h-12 rounded-xl ${iconBgStyles[action.color as keyof typeof iconBgStyles]} flex items-center justify-center`}>
                  <action.icon size={22} />
                </div>
                <span className="text-sm font-semibold text-charcoal-700 text-center">{action.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
