"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import type { HomepageData } from "@/modules/client/directory/types/directory.types";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import ServicePackageCard from "./ServicePackageCard";
import PersonalizedRecommendationSection from "./PersonalizedRecommendationSection";
import { Button } from "@/modules/client/common/components/ui";
import {
  Stethoscope,
  Video,
  Clock,
  UserCheck,
  Building2,
  ArrowRight,
  Eye,
  Heart,
  Activity,
  Zap,
  Sparkles,
  Baby,
  Wind,
  Star,
  Users,
  CalendarCheck,
  Search,
  LayoutGrid,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

const getSpecialtyIcon = (name: string) => {
  const lower = (name || "").toLowerCase();
  if (lower.includes("mắt")) return Eye;
  if (lower.includes("răng") || lower.includes("hàm")) return Sparkles;
  if (lower.includes("tim")) return Heart;
  if (lower.includes("nhi")) return Baby;
  if (lower.includes("thần kinh")) return Zap;
  if (lower.includes("hô hấp")) return Wind;
  if (lower.includes("tai") || lower.includes("mũi") || lower.includes("họng")) return Activity;
  return Stethoscope;
};


type SectionDataProps = {
  homepage: HomepageData | undefined;
  loadingHomepage: boolean;
  selectedBranchId: string;
};

type HeroSectionProps = SectionDataProps & {
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  handleSearchSubmit: React.FormEventHandler<HTMLFormElement>;
  setSelectedBranchId: (branchId: string) => void;
};

function HeroSection({ searchQuery, setSearchQuery, handleSearchSubmit, selectedBranchId, setSelectedBranchId, homepage, loadingHomepage }: HeroSectionProps) {
  const popularKeywords = ["Tim mạch", "Nhi khoa", "Khám tổng quát", "Mắt", "Da liễu"];

  return (
    <section className="relative w-full pt-16 pb-14 sm:pt-24 sm:pb-20 flex flex-col items-center text-center overflow-hidden">
      {/* Background Image: Không gian phòng khám hiện đại, sáng sủa, cao cấp */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=2000&q=85"
          alt="Không gian phòng khám hiện đại VitaCare"
          className="w-full h-full object-cover object-center filter brightness-[1.03]"
        />
        {/* Lớp phủ đa tầng: giữ độ trong sáng, làm nổi bật tiền cảnh mà vẫn thấy rõ không gian y tế */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/94 via-white/85 to-[#f8fafc]" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/50 via-transparent to-white/50" />
      </div>

      <div className="relative z-10 container-luxury max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/95 backdrop-blur-xs border border-emerald-200/80 rounded-full text-xs font-semibold text-[#0d6849] mb-6 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span>Hệ thống Phòng khám &amp; Bác sĩ Gia đình VitaCare</span>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.2] max-w-3xl">
          Chăm sóc sức khỏe tận tâm,<br />
          <span className="text-[#0d6849]">kết nối chuyên gia </span>đầu ngành.
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mt-4 leading-relaxed font-normal">
          VitaCare đồng hành cùng sức khỏe gia đình bạn với đội ngũ bác sĩ đầu ngành, quy trình thăm khám chuẩn mực và trải nghiệm y tế tận tâm.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="w-full max-w-2xl mt-8 bg-white rounded-full shadow-md shadow-emerald-950/5 border border-slate-200/90 p-1.5 sm:p-2 flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2.5 pl-3 sm:pl-4 min-w-0">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0" />
            <input
              className="w-full bg-transparent border-none p-0 focus:ring-0 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none font-normal truncate"
              placeholder="Tìm tên bác sĩ, chuyên khoa hoặc triệu chứng..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="h-6 w-px bg-slate-200 shrink-0 mx-1 hidden sm:block" />

          {/* Tất cả chuyên khoa */}
          <Link
            href={`/bac-si${selectedBranchId ? `?branchId=${selectedBranchId}` : ""}`}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium shrink-0 whitespace-nowrap cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-slate-400" />
            <span>Tất cả chuyên khoa</span>
          </Link>

          {/* Button Tìm kiếm ngay */}
          <button
            type="submit"
            className="bg-[#0d6849] hover:bg-[#0a523a] text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-xs"
          >
            <span>Tìm kiếm ngay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Gợi ý tìm kiếm phổ biến */}
        <div className="flex items-center gap-1.5 sm:gap-2 mt-4 text-xs text-slate-500 flex-wrap justify-center">
          <span className="text-slate-400 text-[11px] sm:text-xs">Tìm kiếm phổ biến:</span>
          {popularKeywords.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => setSearchQuery(kw)}
              className="px-2.5 py-0.5 rounded-full bg-white/80 hover:bg-white border border-slate-200/80 hover:border-emerald-500 text-slate-600 hover:text-[#0d6849] text-[11px] font-medium transition-colors cursor-pointer shadow-2xs"
            >
              {kw}
            </button>
          ))}
        </div>

        {/* Thanh cam kết dịch vụ chuẩn y tế */}
        <div className="mt-8 pt-6 border-t border-emerald-200/50 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0d6849] shrink-0" />
            <span>Bác sĩ CKI - CKII đầu ngành</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0d6849] shrink-0" />
            <span>Đặt lịch đúng giờ, không chờ đợi</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0d6849] shrink-0" />
            <span>Bảo mật bệnh án theo chuẩn y tế</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function SpecialtiesSection({ homepage, selectedBranchId }: Pick<SectionDataProps, "homepage" | "selectedBranchId">) {
  const allSpecialties = (homepage?.specialties ?? homepage?.departments ?? []).map((specialty) => ({ ...specialty, departmentId: specialty.id }))
  const featuredSpecialties = allSpecialties.slice(0, 10)

  return (
    <section className="bg-white py-14">
      <div className="container-luxury max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-3">
          <div>
            <span className="text-xs font-bold text-[#0284c7] tracking-wider uppercase">
              DANH MỤC KHÁM BỆNH
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#062d20] mt-1 tracking-tight">
              Chuyên khoa nổi bật
            </h2>
          </div>
          <Link href="/bac-si" className="text-[#0d6849] hover:underline text-xs font-bold flex items-center gap-1 transition-colors">
            Xem tất cả {allSpecialties.length || 14}+ chuyên khoa →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
          {featuredSpecialties.map((service) => {
            const Icon = getSpecialtyIcon(service.name)
            return (
              <Link
                href={`/bac-si?departmentId=${service.departmentId}&specialtyId=${service.id}${selectedBranchId ? `&branchId=${selectedBranchId}` : ''}`}
                key={service.id}
                className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-5 text-center transition-all duration-200 hover:border-[#10b981]/50 hover:shadow-xs hover:-translate-y-0.5 shadow-2xs cursor-pointer"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-transparent text-[#0d9488] group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 stroke-[1.8]" />
                </div>
                <h3 className="text-xs font-semibold text-slate-800 group-hover:text-[#0d6849] transition-colors line-clamp-2">
                  {service.name}
                </h3>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function SpecialtyPackagesSection({ homepage, loadingHomepage }: Pick<SectionDataProps, "homepage" | "loadingHomepage">) {
  const packages = (homepage?.specialtyPackages ?? []).slice(0, 4)

  return (
    <section className="bg-white py-14">
      <div className="container-luxury">
        <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Đặt khám theo chuyên khoa</p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">Gói khám theo chuyên khoa</h2>
            <p className="mt-1 text-xs text-slate-500">Chọn gói có sẵn, hệ thống tự xác định chuyên khoa và phân công bác sĩ phù hợp.</p>
          </div>
          <Link href="/dat-lich?type=specialty" className="text-xs font-bold text-emerald-700 hover:underline">
            Xem tất cả gói →
          </Link>
        </div>
        {loadingHomepage ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-80 animate-pulse rounded-xl bg-slate-100 border border-slate-300" />
            ))}
          </div>
        ) : packages.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {packages.map((pkg) => (
              <ServicePackageCard
                key={pkg.id}
                category={pkg.specialty.name}
                title={pkg.name}
                description={pkg.description || `Thời lượng dự kiến ${pkg.durationMin} phút`}
                price={pkg.price}
                href={`/dat-lich?type=specialty&branchId=${pkg.branchId}&specialtyId=${pkg.specialtyId}&serviceId=${pkg.id}`}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Cơ sở chưa cấu hình gói khám theo chuyên khoa.
          </p>
        )}
      </div>
    </section>
  )
}

function HealthPackagesSection({ homepage, loadingHomepage }: Pick<SectionDataProps, "homepage" | "loadingHomepage">) {
  const packages = (homepage?.healthPackages ?? []).slice(0, 4)

  return (
    <section className="bg-white py-14">
      <div className="container-luxury">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Sức khỏe · Xét nghiệm · Tầm soát</p>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">Chăm sóc sức khỏe toàn diện</h2>
        </div>
        {loadingHomepage ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-80 animate-pulse rounded-xl bg-slate-100 border border-slate-300" />
            ))}
          </div>
        ) : packages.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {packages.map((pkg) => (
              <ServicePackageCard
                key={pkg.id}
                category="Gói khám sức khỏe"
                title={pkg.name}
                description={pkg.description || pkg.items.slice(0, 3).map((item) => item.medicalService.name).join(' · ')}
                price={pkg.price}
                href={`/dat-lich?type=health-package&branchId=${pkg.branchId}&packageId=${pkg.id}`}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Cơ sở chưa cấu hình gói khám sức khỏe.
          </p>
        )}
      </div>
    </section>
  )
}

function OnlineConsultationSection({ homepage, loadingHomepage, selectedBranchId }: SectionDataProps) {
  const DEFAULT_DOCTOR_AVATARS = [
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1594824813570-889025e11406?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80',
  ]

  const formatName = (fullName: string, rank?: string | null) => {
    let clean = (fullName || '').trim()
    clean = clean.replace(/^(Bác sĩ CKI|Bác sĩ CKII|Bác sĩ|BS\.|BS|\s)+/gi, '').trim()
    return rank ? `${rank} ${clean}` : `BS. ${clean}`
  }

  const doctors = (homepage?.featuredDoctors ?? []).slice(0, 4)

  return (
    <section className="bg-slate-50 py-16 border-y border-slate-200">
      <div className="container-luxury">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Tư vấn trực tuyến</p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">Bác sĩ tư vấn khám bệnh qua video</h2>
          </div>
          <Link href="/bac-si" className="font-bold text-xs text-emerald-700 hover:underline">
            Xem tất cả bác sĩ →
          </Link>
        </div>
        {loadingHomepage ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-80 animate-pulse rounded-xl bg-white border border-slate-300" />
            ))}
          </div>
        ) : doctors.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.map((doctor, idx) => {
              const specialty = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty
              const displayName = formatName(doctor.fullName, doctor.academicRank)
              const avatarSrc = doctor.avatarUrl && doctor.avatarUrl.trim() ? doctor.avatarUrl : DEFAULT_DOCTOR_AVATARS[idx % DEFAULT_DOCTOR_AVATARS.length]

              return (
                <article key={doctor.id} className="flex min-h-[340px] flex-col overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm transition hover:border-emerald-700 hover:shadow group">
                  {/* Top Avatar Banner */}
                  <div className="grid h-32 place-items-center bg-slate-50 border-b border-slate-200">
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-20 w-20 rounded-full object-cover border border-slate-300 shadow-sm group-hover:scale-105 transition-transform"
                    />
                  </div>

                  {/* Ribbon Bar */}
                  <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs flex justify-between items-center">
                    <span className="text-amber-500 font-bold">★ {doctor.ratingAverage.toFixed(1)}</span>
                    <span className="text-slate-500 font-medium">{doctor.experienceYears > 0 ? `${doctor.experienceYears} năm KN` : 'Nhiều năm KN'}</span>
                  </div>

                  {/* Body Content */}
                  <div className="flex flex-1 flex-col p-4 justify-between">
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
                        {displayName}
                      </h3>
                      <p className="mt-1.5 text-xs font-semibold text-emerald-700">
                        {specialty?.name ?? 'Đa khoa'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Phí tư vấn: <strong className="text-slate-800 font-bold">{Number(doctor.consultationFee).toLocaleString('vi-VN')}đ</strong>
                      </p>
                    </div>

                    {/* Action Button */}
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <Button
                        href={`/dat-lich?type=online-consultation&doctor=${doctor.id}${selectedBranchId ? `&branchId=${selectedBranchId}` : ''}`}
                        fullWidth
                      >
                        Tư vấn ngay
                      </Button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Cơ sở chưa có bác sĩ tư vấn.
          </p>
        )}
      </div>
    </section>
  )
}

function FacilitiesSection({ homepage }: Pick<SectionDataProps, "homepage">) {
  return (
    <section className="py-16 bg-slate-50 border-t border-slate-200">
      <div className="container-luxury">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
          <div>
            <span className="text-emerald-700 font-bold tracking-wider text-xs uppercase">Mạng lưới tin cậy</span>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">Cơ sở y tế nổi bật</h2>
          </div>
          <Link href="/phong-kham" className="border border-emerald-700 text-emerald-700 px-5 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700 hover:text-white transition-colors">
            Xem danh sách cơ sở →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(homepage?.branches.length ? homepage.branches.map((branch) => ({
            title: branch.name,
            spec: branch.phoneNumber || 'Cơ sở khám chữa bệnh VitaCare',
            addr: branch.address || 'Đang cập nhật địa chỉ',
            img: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop&q=80',
            tag: branch.code,
            rating: 'VitaCare',
          })) : [
            {
              title: "Trung tâm Y khoa MedLink Q.1",
              spec: "Sản-Nhi, Nội tổng quát, Răng hàm mặt.",
              addr: "85 Cách Mạng Tháng 8, Quận 1, TP.HCM",
              img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop&q=80",
              tag: "TIÊU CHUẨN JCI",
              rating: "4.9",
            },
            {
              title: "Phòng khám Đa khoa Quốc tế Cầu Giấy",
              spec: "Cơ xương khớp, Thần kinh, Tim mạch.",
              addr: "120 Xuân Thủy, Cầu Giấy, Hà Nội",
              img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&auto=format&fit=crop&q=80",
              tag: "CÔNG NGHỆ CAO",
              rating: "4.8",
            },
            {
              title: "Trung tâm Xét nghiệm Di truyền Đà Nẵng",
              spec: "Sàng lọc dị tật, ADN huyết thống.",
              addr: "15 Lê Lợi, Quận Hải Châu, Đà Nẵng",
              img: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=600&auto=format&fit=crop&q=80",
              tag: "XÉT NGHIỆM NHANH",
              rating: "5.0",
            },
          ]).map((facility, index) => (
            <div key={index} className="bg-white rounded-xl border border-slate-300 overflow-hidden group hover:border-emerald-700 hover:shadow-sm transition-all duration-300">
              <div className="h-48 overflow-hidden relative">
                <img
                  alt={facility.title}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                  src={facility.img}
                />
                <span className="absolute top-3 left-3 bg-emerald-700 text-white text-[10px] px-2.5 py-1 font-bold rounded shadow-sm uppercase tracking-wider">
                  {facility.tag}
                </span>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 text-xs font-semibold">CƠ SỞ Y TẾ</span>
                  <div className="flex items-center gap-1 text-amber-500">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-sm font-bold text-charcoal-800">{facility.rating}</span>
                  </div>
                </div>
                <h4 className="font-bold text-lg text-charcoal-900 leading-tight group-hover:text-brand transition-colors">
                  {facility.title}
                </h4>
                <p className="text-neutral-500 text-sm">{facility.spec}</p>
                <div className="flex items-center gap-2 text-neutral-500 text-sm pt-2 border-t border-neutral-100">
                  <svg className="w-4 h-4 text-brand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="truncate">{facility.addr}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsSection({ homepage }: Pick<SectionDataProps, "homepage">) {
  const stats = [
    {
      value: homepage?.stats.doctorCount ?? 0,
      label: 'Bác sĩ chuyên khoa',
      icon: UserCheck,
    },
    {
      value: homepage?.stats.specialtyCount ?? 0,
      label: 'Chuyên khoa thăm khám',
      icon: Stethoscope,
    },
    {
      value: homepage?.stats.branchCount ?? 0,
      label: 'Cơ sở hoạt động',
      icon: Building2,
    },
    {
      value: homepage?.stats.averageRating ? homepage.stats.averageRating.toFixed(1) : '5.0',
      label: 'Đánh giá hài lòng',
      icon: Star,
    },
  ]

  return (
    <section className="bg-amber-50/40 border-y border-amber-200/70 py-10 shadow-sm">
      <div className="container-luxury">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-amber-200/80">
          {stats.map((stat, idx) => {
            const Icon = stat.icon
            return (
              <div
                key={idx}
                className="flex items-center justify-center gap-4 py-4 md:py-2 px-4 text-left"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white border border-amber-300 text-amber-600 shadow-xs">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 leading-tight block">
                    {stat.value}
                  </span>
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    {stat.label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function MedicalNewsSection() {
  return (
    <section className="py-12 container-luxury">
      <div className="text-center mb-10 max-w-2xl mx-auto space-y-2">
        <h2 className="text-xl sm:text-2xl font-bold text-teal-900 uppercase tracking-wide">Kiến Thức Y Khoa Mới Nhất</h2>
        <p className="text-neutral-500 text-xs sm:text-sm">Cập nhật những thông tin y tế hữu ích từ các chuyên gia hàng đầu để bảo vệ sức khỏe gia đình bạn.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Featured News Card - Perfectly Balanced Height */}
        <Link href="/tin-tuc" className="lg:col-span-7 relative group rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-end h-full min-h-[370px]">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{
              backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAyBUOpr1LN4UdueyT1bCZ1gKwGsvmEOKfNQPezJPpiAimtboyK-oSN8sHy9Ss53PvDrTMX1jCx1Lkv-K4txO0nLRxfZMOXtvX-5V96g3yW3GSmtFX_oeOJRcaorM1FwZofLZC5_-nuDRUIivCH4IopgpKN_DGSfdAQfMdwP9j14JKJ3LXwzmgTLeijwryvqJSFgoTisIiJ2Q9l_GO6E6JyRJJjzZA15JiTeaEjtccZ1RLa5qiklDcDygtJXq0cmyMsgtyuFh3Z')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="relative z-10 p-7 text-white space-y-3">
            <span className="bg-brand px-3 py-1 rounded-md text-[10px] font-bold uppercase inline-block tracking-wider">Tin Nổi Bật</span>
            <h3 className="text-xl sm:text-2xl font-bold leading-tight line-clamp-2">Ứng dụng AI trong chẩn đoán ung thư sớm: Bước tiến mới tại Việt Nam</h3>
            <p className="text-xs sm:text-sm opacity-90 line-clamp-2">Các chuyên gia đang triển khai hệ thống phân tích hình ảnh AI giúp tăng tỉ lệ chẩn đoán chính xác lên đến 98%...</p>
            <div className="flex items-center gap-3 text-xs opacity-80 pt-1">
              <span>12 Th05, 2024</span>
              <span>•</span>
              <span>2.450 lượt xem</span>
            </div>
          </div>
        </Link>
        {/* News List Side - Perfectly matched height */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-3.5 h-full">
          {[
            {
              cat: "Dinh Dưỡng",
              title: "Chế độ ăn Địa Trung Hải: Bí quyết cho trái tim khỏe mạnh",
              time: "2 giờ trước",
              img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtEqaq1g7DoduDVU7d-uN6Mq8wnhW__5jGJS8JmOyHq8mwMYA6eFfyLEr4tmG7nQXcAh_uSdIPECBZPdg8zaYpnt6TUifWAQjzQrs3_lI7TgEKP6Sqc6LAM9tLltpiBKj6VH-o7boSHKlhU1OF082maonrSbLedLpz483_6e16Wixccp5WPr7y01--xddyXQiFvbqdIPSRVqWbNtLL6NT2v1q0TPF260CvbiN-NNmufkl96Eui8PQxY3pttPdycX8iKGjBmi6F",
            },
            {
              cat: "Sức Khỏe Tâm Thần",
              title: "5 Cách giảm căng thẳng công việc cho nhân viên văn phòng",
              time: "5 giờ trước",
              img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDUfOn_VMRqtth4u2Jp03c3mvLxvxn5silMPgCjjpSkBVyq2_fBII7H3MH7qWJUIIv9KX7WUI5e_qwc6tGx83K2WHerLzNv0C7HbTEkcDHSBETmBGYkT2YTivYPIE5rMUIvO4lI0A4ZgMGZL3cWiR3wnt2LsUcgRlYra41nQGOzpF3HhuQVhnrcuo3XpOPcEPbN0gXIJhhvkhPTt2UxtklqgS1-FY7xWdShyScTNsrFKIP5tyxKnbKHWH7M5SoxDOQA6areYhfP",
            },
            {
              cat: "Y Học Hiện Đại",
              title: "Vắc-xin thế hệ mới và khả năng bảo vệ trọn đời",
              time: "1 ngày trước",
              img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCIUteIjrMbEZtyr5t7mZYgJk8vWct9HYZYGKSzCH9eg9xqqp1tvvn_F0o322cedCAbLqSqGQOtWgd5QMQMm1418Y00avd9gqaKnVBlyAuT9lj3kfV2yx6i1v2LNx4S-fWHzgrjZ5m3Gu02PD-3Jfeaj3ULqYDoHrEDYBecJ8Z7bhE0Yn2-eRcZWb4upcuBvWsklcWcIKj6V7wtnnoMf_i0Ki1Y-HqpJvJ2SdD3p8aenckf1N8SOwuDKsfcRqv8O5H9HQzzdbUX",
            },
          ].map((news, index) => (
            <Link key={index} href="/tin-tuc" className="flex items-center gap-3.5 p-3.5 bg-white rounded-xl border border-slate-200/50 hover:border-emerald-600 hover:shadow-sm transition-all cursor-pointer group flex-1">
              <div
                className="w-22 h-22 rounded-lg flex-none bg-cover bg-center overflow-hidden"
                style={{ backgroundImage: `url('${news.img}')` }}
              />
              <div className="flex flex-col justify-between min-w-0 flex-1 py-0.5 h-full">
                <div className="space-y-1">
                  <span className="text-emerald-700 text-[10px] font-bold uppercase tracking-wider">{news.cat}</span>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
                    {news.title}
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400">{news.time}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}



function FeaturedDoctorsSection({ homepage, selectedBranchId }: Pick<SectionDataProps, "homepage" | "selectedBranchId">) {
  if (!homepage?.featuredDoctors.length) return null

  const DEFAULT_DOCTOR_AVATARS = [
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1594824813570-889025e11406?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80',
  ]

  const formatDoctorName = (fullName: string, rank?: string | null) => {
    let clean = (fullName || '').trim()
    clean = clean.replace(/^(Bác sĩ CKI|Bác sĩ CKII|Bác sĩ|BS\.|BS|\s)+/gi, '').trim()
    return rank ? `${rank} ${clean}` : `BS. ${clean}`
  }

  return (
    <section className="bg-white py-16">
      <div className="container-luxury">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Chuyên gia VitaCare</p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">Đội ngũ bác sĩ nổi bật</h2>
          </div>
          <Link href="/bac-si" className="font-bold text-xs text-emerald-700 hover:underline">
            Xem tất cả bác sĩ →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {homepage.featuredDoctors.map((doctor, idx) => {
            const specialty = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty
            const displayName = formatDoctorName(doctor.fullName, doctor.academicRank)
            const avatarSrc = doctor.avatarUrl && doctor.avatarUrl.trim() ? doctor.avatarUrl : DEFAULT_DOCTOR_AVATARS[idx % DEFAULT_DOCTOR_AVATARS.length]

            return (
              <article
                key={doctor.id}
                className="flex flex-col justify-between rounded-xl border border-slate-300 bg-white p-5 transition hover:border-emerald-700 hover:shadow-sm group"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-16 w-16 shrink-0 rounded-full object-cover border border-slate-300 shadow-sm group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase text-emerald-700 truncate">
                        {specialty?.name ?? 'Đa khoa'}
                      </p>
                      <h3 className="mt-1 font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                        {displayName}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 font-medium">
                        <span className="text-amber-500 font-bold">★ {doctor.ratingAverage.toFixed(1)}</span>
                        <span className="mx-1.5">•</span>
                        <span>{doctor.experienceYears > 0 ? `${doctor.experienceYears} năm kinh nghiệm` : 'Nhiều năm kinh nghiệm'}</span>
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {doctor.biography || 'Bác sĩ chuyên khoa có nhiều năm kinh nghiệm tận tâm trong thăm khám và điều trị.'}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
                  <Button
                    href={`/dat-lich?doctor=${doctor.id}${selectedBranchId ? `&branchId=${selectedBranchId}` : ''}`}
                    size="sm"
                  >
                    Đặt lịch ngay
                  </Button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const Home = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);
  const { data: homepage, isLoading: loadingHomepage } = useHomepageQuery(selectedBranchId);
  useEffect(() => { if (!selectedBranchId && homepage?.selectedBranch?.id) setSelectedBranchId(homepage.selectedBranch.id) }, [homepage?.selectedBranch?.id, selectedBranchId, setSelectedBranchId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (selectedBranchId || homepage?.selectedBranch?.id) params.set("branchId", selectedBranchId || homepage?.selectedBranch?.id || '');
    setDoctorSearch(searchQuery);
    router.push(`/bac-si?${params.toString()}`);
  };

  return (
    <div className="bg-background text-on-background font-body-md overflow-x-hidden">
      {/* Khối nền Neutral sang trọng, làm nổi bật các thẻ trắng và nút xanh thương hiệu */}
      <div className="bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9]/70 to-white">
        {/* Hero Section */}
        <HeroSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} handleSearchSubmit={handleSearchSubmit} selectedBranchId={selectedBranchId} setSelectedBranchId={setSelectedBranchId} homepage={homepage} loadingHomepage={loadingHomepage} />

        {/* 6 Khối Dịch vụ Y tế */}
        <PersonalizedRecommendationSection selectedBranchId={selectedBranchId} />
      </div>

      {/* Specialties from public homepage API */}
      <SpecialtiesSection homepage={homepage} selectedBranchId={selectedBranchId} />

      {/* Specialty packages from public homepage API */}
      <SpecialtyPackagesSection homepage={homepage} loadingHomepage={loadingHomepage} />

      {/* Health packages from public homepage API */}
      <HealthPackagesSection homepage={homepage} loadingHomepage={loadingHomepage} />

      {/* Online consultation doctors from public homepage API */}
      <OnlineConsultationSection homepage={homepage} loadingHomepage={loadingHomepage} selectedBranchId={selectedBranchId} />

      {/* Featured Healthcare Facilities */}
      <FacilitiesSection homepage={homepage} />

      <FeaturedDoctorsSection homepage={homepage} selectedBranchId={selectedBranchId} />

      {/* Stats Section */}
      <StatsSection homepage={homepage} />

      {/* Medical News Section */}
      <MedicalNewsSection />
    </div>
  );
};

export default Home;
