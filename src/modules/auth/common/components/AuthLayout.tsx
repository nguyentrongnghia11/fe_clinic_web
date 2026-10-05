"use client";

import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showDecorations?: boolean;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  showDecorations = true,
}) => {
  return (
    <div className="min-h-screen flex bg-neutral-50">
      {/* ── Left Panel: Brand / Decoration (hidden on mobile) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center bg-gradient-to-r from-[#001f3f] via-[#003366] to-[#004080]">
        {/* Background geometric shapes */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-white/[0.03] translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-white/[0.04] -translate-x-1/2 translate-y-1/2" />
          <div className="absolute top-1/3 left-1/4 w-[200px] h-[200px] rounded-full bg-white/[0.02]" />
          {/* Diagonal grid pattern */}
          <svg
            className="absolute inset-0 w-full h-full opacity-[0.04]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="white"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Floating decorative cards */}
        <div className="absolute top-16 left-12 w-48 h-32 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 rotate-[-8deg] shadow-2xl animate-pulse-soft" />
        <div className="absolute bottom-20 right-16 w-56 h-36 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 rotate-[5deg] shadow-2xl animate-pulse-soft" style={{ animationDelay: "0.5s" }} />
        <div className="absolute top-1/2 right-8 w-40 h-24 bg-white/8 backdrop-blur-md rounded-2xl border border-white/15 rotate-[12deg] shadow-xl animate-pulse-soft" style={{ animationDelay: "1s" }} />

        {/* Center content */}
        <div className="relative z-10 text-center px-12 max-w-lg">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute -inset-4 bg-white/10 rounded-3xl blur-xl" />
              <img
                src="/imgs/logo/logo2.png"
                alt="VitaCare Logo"
                className="relative h-20 w-auto object-contain mx-auto drop-shadow-md"
              />
            </div>
          </div>

          <h1 className="text-3xl font-extrabold text-white mb-4 leading-tight">
            Chào mừng đến với VitaCare
          </h1>
          <p className="text-white/80 text-base leading-relaxed">
            Hệ thống y tế thông minh và đặt lịch khám bệnh trực tuyến hàng đầu - đồng hành chăm sóc sức khỏe toàn diện cho bạn và gia đình.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-3 mt-8 justify-center">
            {[
              "Đặt khám nhanh chóng",
              "Bác sĩ chuyên khoa giỏi",
              "Hồ sơ bệnh án số",
            ].map((feature) => (
              <span
                key={feature}
                className="px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm border border-white/15 font-medium"
              >
                {feature}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
          >
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="white"
              fillOpacity="0.05"
            />
          </svg>
        </div>
      </div>

      {/* ── Right Panel: Auth Form ── */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <img
              src="/imgs/logo/logo2.png"
              alt="VitaCare Logo"
              className="h-16 w-auto object-contain"
            />
          </div>

          {/* Page title */}
          {(title || subtitle) && (
            <div className="mb-8 text-center lg:text-left">
              {title && (
                <h2 className="text-2xl font-bold text-neutral-800 mb-2">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-neutral-500 text-sm leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
