"use client";

import React from "react";
import Link from "next/link";
import { Calendar, ArrowRight, Phone, Mail, Globe, Share2 } from "lucide-react";
import type { HomepageData } from "@/modules/client/directory/types/directory.types";
import AiSearchBar from "@/modules/client/services/components/AiSearchBar";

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

  return (
    <section className="relative z-20 w-full min-h-[90vh] md:min-h-screen -mt-16 md:-mt-18 flex flex-col justify-end bg-gradient-to-br from-[#fcfefe] via-[#f3faf6] to-[#e7f7ee] pt-20 sm:pt-24 pb-0">
      {/* Vầng sáng nền mềm mại tông xanh lá chủ đạo (Emerald glow) - Bọc trong overflow-hidden để không tràn trang */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-0">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] lg:w-[800px] h-[600px] lg:h-[800px] bg-gradient-to-br from-emerald-200/45 via-teal-100/25 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-[-80px] top-24 w-72 h-72 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none" />
      </div>

      <div className="relative z-10 w-full container-luxury flex-1 flex flex-col justify-end text-left">
        {/* KHỐI 2 CỘT CHÍNH: Cột chữ & Cột Bác sĩ (Chạm đáy khớp mép) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">

          {/* CỘT TRÁI (7 COLS): Tiêu đề chuẩn ĐẶT LỊCH, Nút bấm & 3 Chỉ số uy tín */}
          <div className="lg:col-span-7 xl:col-span-7 text-left pb-12 sm:pb-16 lg:pb-20 pt-4">
            {/* Tiêu đề ngắn gọn, giãn dòng hoàn toàn không bị đè chữ */}
            {title ? (
              title
            ) : (
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-[3.25rem] font-extrabold text-slate-900 tracking-tight leading-normal flex flex-col gap-2.5 sm:gap-3.5">
                <span>Đặt Lịch Khám Bệnh</span>
                <span className="text-emerald-600">Nhanh Chóng &amp; Dễ Dàng</span>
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
                className="w-full sm:w-auto justify-center bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-7 sm:px-8 py-3.5 rounded-lg font-bold text-sm shadow-lg shadow-emerald-600/25 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Đặt Lịch Khám Ngay</span>
              </Link>
              <a
                href="#dich-vu"
                className="w-full sm:w-auto justify-center sm:justify-start text-slate-700 hover:text-emerald-700 font-semibold text-sm transition-colors cursor-pointer py-2 flex items-center gap-1.5"
              >
                <span>Xem Gói Khám &amp; Bảng Giá</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* AI SEMANTIC SYMPTOM SEARCH BAR */}
            {!hideSearchBar && (
              <div className="mt-8 max-w-xl relative z-40">
                <AiSearchBar
                  showDropdown={true}
                  selectedBranchId={selectedBranchId}
                  placeholder="Mô tả triệu chứng (ví dụ: tức ngực, mất ngủ... AI gợi ý ngay)"
                />
              </div>
            )}

            {/* DẢI 3 CHỈ SỐ THỐNG KÊ (Stats Counter) */}
            <div className="mt-10 sm:mt-14 flex items-center justify-between sm:justify-start gap-4 sm:gap-10 lg:gap-14 max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">50k+</div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 font-medium">Bệnh nhân tin tưởng</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">350+</div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 font-medium">Bác sĩ chuyên khoa</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">98%</div>
                <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 font-medium">Hài lòng dịch vụ</div>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI (5 COLS): Ảnh Bác sĩ khớp đáy hoàn toàn chuẩn Mẫu gốc */}
          <div className="relative flex lg:col-span-5 xl:col-span-5 items-end justify-center self-end pt-4 lg:pt-0">
            {/* Vầng sáng radial xanh emerald sau lưng bác sĩ */}
            <div className="absolute w-80 h-80 sm:w-[500px] sm:h-[500px] rounded-full bg-gradient-to-br from-emerald-200/50 via-teal-100/30 to-transparent blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-0" />

            {/* Ảnh Bác sĩ đã tách nền (Chạm đáy hoàn toàn không có khoảng hở) */}
            <div className="relative z-10 w-full flex justify-center items-end">
              <img
                src="/imgs/home/doctor-hero-exact-removebg-preview.png"
                alt="Bác sĩ chuyên khoa VitaCare - Đặt lịch khám dễ dàng"
                className="w-full h-auto max-h-[380px] sm:max-h-[480px] lg:max-h-[660px] xl:max-h-[720px] max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-[540px] object-contain object-bottom drop-shadow-[0_25px_40px_rgba(5,150,105,0.15)] pointer-events-none select-none block align-bottom"
              />
            </div>

            {/* Thanh Social Media dọc ở mép phải */}
            <div className="hidden xl:flex flex-col items-center gap-3 absolute -right-2 top-1/2 -translate-y-1/2 z-20">
              <div className="w-[2px] h-10 bg-emerald-400 rounded-full" />
              {/* Hotline */}
              <a
                href="tel:19001234"
                className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title="Tổng đài: 1900 1234"
              >
                <Phone className="w-4 h-4" />
              </a>
              {/* Mail */}
              <a
                href="mailto:contact@vitacare.vn"
                className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
                title="Email hỗ trợ: contact@vitacare.vn"
              >
                <Mail className="w-4 h-4" />
              </a>
              {/* Website */}
              <a
                href="/"
                className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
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
                className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer"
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
