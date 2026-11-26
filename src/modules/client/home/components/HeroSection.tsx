"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  ArrowRight,
  Phone,
  Mail,
  Globe,
  Share2,
  Stethoscope,
  UserCheck,
  Video,
  Clock,
  Users,
} from "lucide-react";
import type { HomepageData } from "@/modules/client/directory/models/directory.model";
import SearchBar from "@/modules/client/services/components/SearchBar";
import { getBranchSlug } from "@/common/utils/slug";

export type HeroSectionProps = {
  homepage: HomepageData | undefined;
  selectedBranchId: string;
  title?: React.ReactNode;
  description?: string;
  hideSearchBar?: boolean;
};

export default function HeroSection({
  homepage,
  selectedBranchId = "",
  hideSearchBar = false,
  title,
  description = "Tìm bác sĩ, chọn dịch vụ và chủ động thời gian khám cho bạn và gia đình.",
}: HeroSectionProps) {
  const currentBranch =
    (homepage?.branches ?? []).find((b) => b.id === selectedBranchId) || homepage?.selectedBranch;
  const branchSlug = currentBranch ? getBranchSlug(currentBranch) : (selectedBranchId || '');

  const QUICK_SERVICES = [
    {
      id: "specialty",
      title: "Khám chuyên khoa",
      icon: Stethoscope,
      href: "/dat-lich?type=specialty",
    },
    {
      id: "doctor",
      title: "Khám cùng bác sĩ",
      icon: UserCheck,
      href: `/bac-si${branchSlug ? `?branch=${branchSlug}` : ""}`,
    },
    {
      id: "online",
      title: "Tư vấn online",
      icon: Video,
      href: `/bac-si?type=online-consultation${branchSlug ? `&branch=${branchSlug}` : ""}`,
    },
    {
      id: "after-hours",
      title: "Khám ngoài giờ",
      icon: Clock,
      href: "/dat-lich?type=after-hours",
    },
    {
      id: "family",
      title: "Khám gia đình",
      icon: Users,
      href: "/dat-lich?type=family",
    },
  ];

  return (
    <section className="relative z-20 w-full lg:min-h-[90vh] xl:min-h-screen -mt-16 md:-mt-18 flex flex-col justify-end bg-gradient-to-br from-[#fcfefe] via-[#f3faf6] to-[#e7f7ee] pt-20 pb-6 sm:pt-24 sm:pb-8 lg:pb-0">
      {/* Vầng sáng nền mềm mại đồng bộ tông xanh lá #28a745 - Bọc trong overflow-hidden để không tràn trang */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-0">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] lg:w-[800px] h-[600px] lg:h-[800px] bg-gradient-to-br from-[#28a745]/15 via-[#28a745]/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-[-80px] top-24 w-72 h-72 bg-[#28a745]/8 rounded-full blur-3xl pointer-events-none" />
      </div>

      <div className="relative z-10 w-full container-luxury flex-1 flex flex-col justify-end text-left">
        {/* KHỐI 2 CỘT CHÍNH: Cột chữ & Cột Bác sĩ (Chạm đáy khớp mép) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-end">

          {/* CỘT TRÁI (7 COLS): Tiêu đề chuẩn ĐẶT LỊCH, Nút bấm & Ô tìm kiếm */}
          <div className="lg:col-span-7 xl:col-span-7 text-center lg:text-left pb-0 lg:pb-16 pt-2 sm:pt-4">
            {/* Tiêu đề ngắn gọn, giãn dòng hoàn toàn không bị đè chữ */}
            {title ? (
              title
            ) : (
              <h1 className="text-[1.65rem] sm:text-4xl lg:text-[2.75rem] xl:text-[3.25rem] font-extrabold text-slate-900 tracking-tight leading-tight sm:leading-normal flex flex-col gap-1 sm:gap-3.5">
                <span>Đặt Lịch Khám Bệnh</span>
                <span className="text-[#28a745]">Nhanh Chóng &amp; Dễ Dàng</span>
              </h1>
            )}

            {/* Đoạn mô tả thoáng đãng, 2 dòng tự nhiên */}
            <p className="mt-2.5 sm:mt-6 text-xs sm:text-lg text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              {description}
            </p>

            {/* AI SEMANTIC SYMPTOM SEARCH BAR - ưu tiên lên trên CTA ở mobile */}
            {!hideSearchBar && (
              <div className="mt-4 sm:mt-6 lg:hidden relative z-40 text-left">
                <SearchBar
                  showDropdown={true}
                  selectedBranchId={selectedBranchId}
                  placeholder="Tìm gói khám, bác sĩ, cơ sở…"
                />
              </div>
            )}

            {/* Cặp nút hành động */}
            <div className="mt-3.5 sm:mt-8 lg:mt-10 grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:justify-center lg:justify-start sm:gap-6">
              <Link
                href="/dat-lich"
                className="justify-center bg-[#28a745] hover:bg-[#218838] active:bg-[#1e7e34] text-white px-3 sm:px-8 py-3 sm:py-3.5 rounded-xl lg:rounded-lg font-bold text-xs sm:text-sm shadow-md shadow-[#28a745]/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 sm:gap-2 whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Đặt Lịch Khám</span>
              </Link>
              <a
                href="#dich-vu"
                className="justify-center sm:justify-start bg-white lg:bg-transparent border border-slate-200 lg:border-0 text-slate-700 hover:text-[#28a745] hover:border-[#28a745]/40 font-semibold text-xs sm:text-sm transition-colors cursor-pointer px-3 lg:px-0 py-3 sm:py-2 rounded-xl lg:rounded-none flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Xem Gói Khám</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </a>
            </div>

            {/* AI SEMANTIC SYMPTOM SEARCH BAR - desktop */}
            {!hideSearchBar && (
              <div className="hidden lg:block mt-10 max-w-3xl xl:max-w-[780px] relative z-40">
                <SearchBar
                  showDropdown={true}
                  selectedBranchId={selectedBranchId}
                  placeholder="Tìm tên gói khám, dịch vụ, bác sĩ hoặc cơ sở…"
                />
              </div>
            )}

            {/* CỤM HÌNH THỨC ĐẶT KHÁM NHANH */}
            <div className="mt-4 sm:mt-8 lg:mt-11 max-w-xl sm:max-w-2xl lg:max-w-3xl xl:max-w-[820px] mx-auto lg:mx-0 relative z-30 bg-white/90 lg:bg-transparent rounded-2xl lg:rounded-none border border-emerald-100/80 lg:border-0 p-2.5 sm:p-4 lg:p-0 shadow-xs lg:shadow-none">
              <div className="flex flex-wrap items-stretch justify-center gap-2 sm:grid sm:grid-cols-5 sm:gap-4 md:gap-6 lg:gap-8 lg:py-2">
                {QUICK_SERVICES.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="group flex flex-col items-center justify-center text-center cursor-pointer w-[calc((100%-16px)/3)] sm:w-auto rounded-xl lg:rounded-none bg-emerald-50/50 hover:bg-emerald-50 lg:bg-transparent lg:hover:bg-transparent p-2 sm:p-2.5 lg:p-0 transition-colors"
                    >
                      {/* Vòng tròn trắng thu nhỏ gọn gàng */}
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white shadow-xs border border-emerald-100 lg:border-slate-200/90 group-hover:border-[#28a745] group-hover:shadow-sm flex items-center justify-center text-[#28a745] group-hover:text-[#218838] transition-all duration-200">
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.8} />
                      </div>

                      {/* Chữ dịch vụ */}
                      <div className="mt-1.5 sm:mt-2.5 lg:mt-3 flex items-center justify-center w-full">
                        <span className="text-[11px] sm:text-[11.5px] lg:text-[12px] font-medium text-slate-700 group-hover:text-[#28a745] transition-colors text-center leading-tight">
                          {item.title}
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>

          </div>

          {/* CỘT PHẢI (5 COLS): Ảnh Bác sĩ desktop */}
          <div className="relative hidden lg:flex lg:col-span-5 xl:col-span-5 items-end justify-center self-end pt-0">
            {/* Vầng sáng radial xanh sau lưng bác sĩ đồng bộ tông #28a745 */}
            <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#28a745]/20 via-[#28a745]/8 to-transparent blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-0" />

            {/* Ảnh Bác sĩ đã tách nền (Chạm đáy hoàn toàn không có khoảng hở) */}
            <div className="relative z-10 w-full flex justify-center items-end">
              <img
                src="/imgs/home/doctor-hero-exact-removebg-preview.png"
                alt="Bác sĩ chuyên khoa VitaCare - Đặt lịch khám dễ dàng"
                className="w-full h-auto max-h-[660px] xl:max-h-[720px] max-w-lg xl:max-w-[540px] object-contain object-bottom drop-shadow-[0_25px_40px_rgba(40,167,69,0.12)] pointer-events-none select-none block align-bottom"
              />
            </div>

            {/* Thanh Social Media dọc ở mép phải */}
            <div className="hidden xl:flex flex-col items-center gap-3 absolute -right-2 top-1/2 -translate-y-1/2 z-20">
              <div className="w-[2px] h-10 bg-[#28a745]/60 rounded-full" />
              {/* Hotline */}
              <a
                href={currentBranch?.phoneNumber ? `tel:${currentBranch.phoneNumber.replace(/[^+\d]/g, "")}` : "/contact"}
                className="w-8 h-8 rounded-full bg-[#28a745] hover:bg-[#218838] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title={currentBranch?.phoneNumber ? `Liên hệ ${currentBranch.name}: ${currentBranch.phoneNumber}` : "Thông tin liên hệ cơ sở"}
              >
                <Phone className="w-4 h-4" />
              </a>
              {/* Mail */}
              <a
                href={currentBranch?.email ? `mailto:${currentBranch.email}` : "/contact"}
                className="w-8 h-8 rounded-full bg-[#28a745] hover:bg-[#218838] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title={currentBranch?.email ? `Email hỗ trợ: ${currentBranch.email}` : "Thông tin hỗ trợ cơ sở"}
              >
                <Mail className="w-4 h-4" />
              </a>
              {/* Website */}
              <a
                href="/"
                className="w-8 h-8 rounded-full bg-[#28a745] hover:bg-[#218838] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title="Hệ thống VitaCare Clinic"
              >
                <Globe className="w-4 h-4" />
              </a>
              {/* Share */}
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.share) {
                    navigator.share({ title: 'VitaCare Clinic', url: window.location.href }).catch(() => {});
                  }
                }}
                className="w-8 h-8 rounded-full bg-[#28a745] hover:bg-[#218838] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title="Chia sẻ"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
