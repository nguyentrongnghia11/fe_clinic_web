"use client";

import React from "react";
import { CalendarCheck, Stethoscope, FileText } from "lucide-react";

const FEATURES = [
  { label: "Đặt khám nhanh chóng", icon: CalendarCheck },
  { label: "Bác sĩ chuyên khoa giỏi", icon: Stethoscope },
  { label: "Hồ sơ bệnh án số", icon: FileText },
];

export default function AuthBrandPanel() {
  return (
    <div className="hidden md:flex md:w-1/2 relative overflow-hidden items-center justify-center bg-gradient-to-br from-[#196f2d] via-[#218838] to-[#28a745] self-stretch min-h-[480px] px-7 py-10">
      {/* Background geometric shapes & grid */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-white/[0.05] translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white/[0.05] -translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/3 left-1/4 w-36 h-36 rounded-full bg-white/[0.03]" />
        <svg className="absolute inset-0 w-full h-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="auth-brand-grid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-brand-grid)" />
        </svg>
      </div>

      {/* Floating decorative glass cards */}
      <div className="absolute top-8 left-6 w-32 h-20 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 rotate-[-8deg] shadow-xl pointer-events-none" />
      <div className="absolute bottom-10 right-6 w-36 h-24 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 rotate-[5deg] shadow-xl pointer-events-none" />
      <div className="absolute top-1/2 right-4 w-24 h-16 bg-white/[0.08] backdrop-blur-md rounded-2xl border border-white/15 rotate-[12deg] shadow-lg pointer-events-none" />

      {/* Center content */}
      <div className="relative z-10 text-center max-w-xs mx-auto">
        <div className="flex justify-center mb-5">
          <div className="relative inline-flex items-center justify-center">
            <div className="absolute -inset-2 bg-white/20 rounded-2xl blur-md" />
            <div className="relative inline-flex items-center justify-center bg-white px-4 py-2.5 rounded-2xl shadow-lg ring-1 ring-white/40">
              <img
                src="/imgs/logo/logo2.png"
                alt="VitaCare Logo"
                className="h-11 w-auto object-contain"
              />
            </div>
          </div>
        </div>

        <h2 className="text-xl lg:text-2xl font-extrabold text-white mb-2.5 leading-snug tracking-tight">
          Chào mừng đến với VitaCare
        </h2>
        <p className="text-white/90 text-xs lg:text-sm leading-relaxed">
          Hệ thống y tế thông minh và đặt lịch khám bệnh trực tuyến hàng đầu - đồng hành chăm sóc sức khỏe toàn diện cho bạn và gia đình.
        </p>

        <div className="flex flex-wrap gap-2 mt-6 justify-center">
          {FEATURES.map(({ label, icon: Icon }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-white text-[11px] border border-white/25 font-medium shadow-xs"
            >
              <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
