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
  CalendarClock,
  Clock,
  Users,
} from "lucide-react";
import type { HomepageData } from "@/modules/client/directory/types/directory.types";
import AiSearchBar from "@/modules/client/services/components/AiSearchBar";
import { getBranchSlug } from "@/common/utils/slug";

export type HeroSectionProps = {
  homepage: HomepageData | undefined;
  loadingHomepage: boolean;
  selectedBranchId: string;
  searchQuery?: string;
  setSearchQuery?: React.Dispatch<React.SetStateAction<string>>;
  handleSearchSubmit?: React.FormEventHandler<HTMLFormElement>;
  setSelectedBranchId: (branchId: string) => void;
  badgeText?: string;
  title?: React.ReactNode;
  description?: string;
  searchLabel?: string;
  searchPlaceholder?: string;
  popularKeywords?: string[];
  hideSearchBar?: boolean;
  customActions?: React.ReactNode;
};

export default function HeroSection({
  homepage,
  loadingHomepage,
  selectedBranchId = "",
  hideSearchBar = false,
  badgeText = "Hệ thống y tế đạt chuẩn quốc tế",
  title,
  description = "Hơn 350+ bác sĩ chuyên khoa giỏi. Đặt lịch khám nhanh chóng, chủ động thời gian.",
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
      title: "Gọi video bác sĩ",
      icon: Video,
      href: `/bac-si?type=online-consultation${branchSlug ? `&branch=${branchSlug}` : ""}`,
    },
    {
      id: "followup",
      title: "Tái khám theo hẹn",
      icon: CalendarClock,
      href: `/dat-lich?flow=followup${branchSlug ? `&branch=${branchSlug}` : ""}`,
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
    <section className="relative z-20 w-full min-h-[90vh] md:min-h-screen -mt-16 md:-mt-18 flex flex-col justify-end bg-gradient-to-br from-[#fcfefe] via-[#f3faf6] to-[#e7f7ee] pt-20 sm:pt-24 pb-0">
      {/* Vầng sáng nền mềm mại đồng bộ tông xanh lá #28a745 - Bọc trong overflow-hidden để không tràn trang */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-0">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] lg:w-[800px] h-[600px] lg:h-[800px] bg-gradient-to-br from-[#28a745]/15 via-[#28a745]/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-[-80px] top-24 w-72 h-72 bg-[#28a745]/8 rounded-full blur-3xl pointer-events-none" />
      </div>

      <div className="relative z-10 w-full container-luxury flex-1 flex flex-col justify-end text-left">
        {/* KHỐI 2 CỘT CHÍNH: Cột chữ & Cột Bác sĩ (Chạm đáy khớp mép) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">

          {/* CỘT TRÁI (7 COLS): Tiêu đề chuẩn ĐẶT LỊCH, Nút bấm & Ô tìm kiếm */}
          <div className="lg:col-span-7 xl:col-span-7 text-left pb-12 sm:pb-14 lg:pb-16 pt-4">
            {/* Tiêu đề ngắn gọn, giãn dòng hoàn toàn không bị đè chữ */}
            {title ? (
              title
            ) : (
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-[3.25rem] font-extrabold text-slate-900 tracking-tight leading-normal flex flex-col gap-2.5 sm:gap-3.5">
                <span>Đặt Lịch Khám Bệnh</span>
                <span className="text-[#28a745]">Nhanh Chóng &amp; Dễ Dàng</span>
              </h1>
            )}

            {/* Đoạn mô tả thoáng đãng, 2 dòng tự nhiên */}
            <p className="mt-5 sm:mt-7 text-base sm:text-lg text-slate-500 max-w-xl leading-relaxed font-normal">
              {description}
            </p>

            {/* Cặp nút hành động rộng rãi */}
            <div className="mt-8 sm:mt-10 flex items-center gap-4 sm:gap-6 flex-wrap">
              <Link
                href="/dat-lich"
                className="w-full sm:w-auto justify-center bg-[#28a745] hover:bg-[#218838] active:bg-[#1e7e34] text-white px-7 sm:px-8 py-3.5 rounded-lg font-bold text-sm shadow-lg shadow-[#28a745]/25 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Đặt Lịch Khám Ngay</span>
              </Link>
              <a
                href="#dich-vu"
                className="w-full sm:w-auto justify-center sm:justify-start text-slate-700 hover:text-[#28a745] font-semibold text-sm transition-colors cursor-pointer py-2 flex items-center gap-1.5"
              >
                <span>Xem Gói Khám &amp; Bảng Giá</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* AI SEMANTIC SYMPTOM SEARCH BAR */}
            {!hideSearchBar && (
              <div className="mt-8 sm:mt-10 max-w-xl sm:max-w-2xl lg:max-w-3xl xl:max-w-[780px] relative z-40">
                <AiSearchBar
                  showDropdown={true}
                  selectedBranchId={selectedBranchId}
                  placeholder="Mô tả triệu chứng (ví dụ: tức ngực, mất ngủ... AI gợi ý ngay)"
                />
              </div>
            )}

            {/* CỤM HÌNH THỨC ĐẶT KHÁM NHANH (Nhỏ gọn tinh tế, thoáng đãng, không bị khít) */}
            <div className="mt-9 sm:mt-11 max-w-xl sm:max-w-2xl lg:max-w-3xl xl:max-w-[820px] relative z-30">
              <div className="flex items-start gap-6 sm:gap-4 md:gap-6 lg:gap-8 overflow-x-auto no-scrollbar sm:grid sm:grid-cols-6 sm:overflow-visible py-2">
                {QUICK_SERVICES.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="group flex flex-col items-center text-center cursor-pointer shrink-0 px-2 sm:px-0 sm:w-auto transition-colors"
                    >
                      {/* Vòng tròn trắng thu nhỏ gọn gàng 40px - 44px */}
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-xs border border-slate-200/90 group-hover:border-[#0f4c81] group-hover:shadow-sm flex items-center justify-center text-[#0f4c81] group-hover:text-[#0a355c] transition-all duration-200">
                        <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5" strokeWidth={1.6} />
                      </div>

                      {/* Chữ dịch vụ 1 dòng thẳng thớm, hover chuyển màu Navy đồng bộ */}
                      <div className="mt-2.5 sm:mt-3 flex items-center justify-center w-full">
                        <span className="text-[11px] sm:text-[11.5px] lg:text-[12px] font-medium text-slate-700 group-hover:text-[#0f4c81] transition-colors text-center whitespace-nowrap">
                          {item.title}
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>

          </div>

          {/* CỘT PHẢI (5 COLS): Ảnh Bác sĩ khớp đáy hoàn toàn chuẩn Mẫu gốc */}
          <div className="relative flex lg:col-span-5 xl:col-span-5 items-end justify-center self-end pt-4 lg:pt-0">
            {/* Vầng sáng radial xanh sau lưng bác sĩ đồng bộ tông #28a745 */}
            <div className="absolute w-80 h-80 sm:w-[500px] sm:h-[500px] rounded-full bg-gradient-to-br from-[#28a745]/20 via-[#28a745]/8 to-transparent blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-0" />

            {/* Ảnh Bác sĩ đã tách nền (Chạm đáy hoàn toàn không có khoảng hở) */}
            <div className="relative z-10 w-full flex justify-center items-end">
              <img
                src="/imgs/home/doctor-hero-exact-removebg-preview.png"
                alt="Bác sĩ chuyên khoa VitaCare - Đặt lịch khám dễ dàng"
                className="w-full h-auto max-h-[380px] sm:max-h-[480px] lg:max-h-[660px] xl:max-h-[720px] max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-[540px] object-contain object-bottom drop-shadow-[0_25px_40px_rgba(40,167,69,0.12)] pointer-events-none select-none block align-bottom"
              />
            </div>

            {/* Thanh Social Media dọc ở mép phải */}
            <div className="hidden xl:flex flex-col items-center gap-3 absolute -right-2 top-1/2 -translate-y-1/2 z-20">
              <div className="w-[2px] h-10 bg-[#28a745]/60 rounded-full" />
              {/* Hotline */}
              <a
                href="tel:19001234"
                className="w-8 h-8 rounded-full bg-[#28a745] hover:bg-[#218838] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title="Tổng đài: 1900 1234"
              >
                <Phone className="w-4 h-4" />
              </a>
              {/* Mail */}
              <a
                href="mailto:contact@vitacare.vn"
                className="w-8 h-8 rounded-full bg-[#28a745] hover:bg-[#218838] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title="Email hỗ trợ: contact@vitacare.vn"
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
