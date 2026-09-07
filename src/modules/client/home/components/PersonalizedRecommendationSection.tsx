"use client"

import React, { useEffect, useState, useMemo, useRef } from "react"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import {
  getMyAppointmentsAction,
  getPatientProfilesAction,
} from "@/modules/client/booking/actions/booking.actions"
import type { MyAppointment, PatientProfile } from "@/modules/client/booking/services/bookingService"
import { directoryService } from "@/modules/client/directory/services/directory.service"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"
import {
  recommendationService,
  type RecommendedPackageItem,
} from "@/modules/client/home/services/recommendation.service"
import {
  CalendarClock,
  Stethoscope,
  FileHeart,
  UserCheck,
  ChevronDown,
  AlertCircle,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

interface PersonalizedRecommendationSectionProps {
  selectedBranchId?: string
}

export default function PersonalizedRecommendationSection({
  selectedBranchId,
}: PersonalizedRecommendationSectionProps) {
  const { isAuthenticated } = useAuth()
  const [appointments, setAppointments] = useState<MyAppointment[]>([])
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [packages, setPackages] = useState<HealthPackage[]>([])
  const [activeProfileId, setActiveProfileId] = useState<string>("")
  const [aiPackages, setAiPackages] = useState<RecommendedPackageItem[]>([])
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0)
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isAuthenticated) return

    let isMounted = true
    Promise.all([
      getMyAppointmentsAction(),
      getPatientProfilesAction(),
      directoryService.healthPackages(selectedBranchId).catch(() => []),
    ])
      .then(([appRes, profRes, pkgsRes]) => {
        if (!isMounted) return
        if (appRes.success && Array.isArray(appRes.data)) {
          setAppointments(appRes.data)
        }
        if (profRes.success && Array.isArray(profRes.data)) {
          setProfiles(profRes.data)
          if (profRes.data.length > 0) {
            const main =
              profRes.data.find((p) => p.isMainProfile || p.relationshipToAccount === "SELF") ||
              profRes.data[0]
            setActiveProfileId((prev) => prev || main.id)
          }
        }
        if (Array.isArray(pkgsRes)) {
          setPackages(pkgsRes)
        }
      })
      .catch(() => {})

    return () => {
      isMounted = false
    }
  }, [isAuthenticated, selectedBranchId])

  // Lấy dữ liệu đề xuất cá nhân hóa từ Backend (Redis Cache < 5ms hoặc AI Worker)
  useEffect(() => {
    if (!isAuthenticated || !activeProfileId) return

    let isMounted = true
    setIsAiLoading(true)
    recommendationService
      .getProfileRecommendations(activeProfileId, selectedBranchId)
      .then((res) => {
        if (!isMounted) return
        if (res && Array.isArray(res.packages) && res.packages.length > 0) {
          setAiPackages(res.packages)
          setSelectedPkgIndex(0)
        }
      })
      .catch((err) => {
        console.warn("Failed to load profile recommendations:", err)
      })
      .finally(() => {
        if (isMounted) setIsAiLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [isAuthenticated, activeProfileId, selectedBranchId])

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowProfileDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Helper tính tuổi
  const getAge = (dobStr?: string) => {
    if (!dobStr) return 0
    const dob = new Date(dobStr)
    if (Number.isNaN(dob.getTime())) return 0
    return Math.abs(new Date(Date.now() - dob.getTime()).getUTCFullYear() - 1970)
  }

  // Hồ sơ hiện tại đang chọn
  const activeProfile = useMemo(() => {
    return profiles.find((p) => p.id === activeProfileId) || profiles[0]
  }, [profiles, activeProfileId])

  // Lịch sử khám của hồ sơ hiện tại
  const profileAppointments = useMemo(() => {
    if (!activeProfile) return []
    return appointments.filter((a) => a.patient?.id === activeProfile.id)
  }, [appointments, activeProfile])

  // 1. Dữ liệu Thẻ 1: Nhắc hẹn Tái khám (hoặc Khám chuyên khoa ban đầu nếu chưa từng khám)
  const followUpCard = useMemo(() => {
    // Chỉ lấy cuộc hẹn của hồ sơ hiện tại hoặc cuộc hẹn gần nhất có bác sĩ
    const pastApp = profileAppointments.find((a) => a.doctor?.id) || appointments.find((a) => a.doctor?.id && a.patient?.id === activeProfile?.id)

    if (pastApp && pastApp.doctor) {
      let doctorClean = pastApp.doctor.fullName.replace(/^(Bác sĩ CKI|Bác sĩ CKII|Bác sĩ|BS\.|BS|\s)+/gi, "").trim()
      const doctorDisplayName = `BS. CKI ${doctorClean || pastApp.doctor.fullName}`
      const doctorShortName = doctorClean.split(" ").slice(-1)[0] || "Bác sĩ"
      const specialtyName = pastApp.service?.name || "Chuyên khoa Tim mạch"

      // Hạn hẹn tái khám (Tính 30 ngày từ lần khám trước hoặc ngày cụ thể)
      let dueDateFormatted = "Trong vòng 7 ngày tới"
      if (pastApp.appointmentDate) {
        const appDate = new Date(pastApp.appointmentDate)
        if (!Number.isNaN(appDate.getTime())) {
          const targetDate = new Date(appDate.getTime() + 30 * 24 * 60 * 60 * 1000)
          dueDateFormatted = `Trước ngày ${targetDate.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}`
        }
      }

      return {
        hasAppointment: true,
        headerTag: "Nhắc hẹn tái khám",
        badgeText: "Chỉ định từ bác sĩ",
        doctorDisplayName,
        doctorShortName,
        specialtyName,
        diagnosisLabel: "Chẩn đoán đợt trước:",
        diagnosisText: pastApp.service?.name ? `Theo dõi sau khám ${pastApp.service.name}` : "Tái khám theo dõi tiến trình điều trị",
        dueDate: dueDateFormatted,
        isUrgent: true,
        buttonText: `Đặt lịch với BS. ${doctorShortName}`,
        bookingUrl: `/dat-lich?flow=followup&doctor=${pastApp.doctor.id}&doctorId=${pastApp.doctor.id}&specialty=${encodeURIComponent(specialtyName)}&diagnosis=${encodeURIComponent("Tái khám định kỳ")}&profileId=${activeProfile?.id || pastApp.patient?.id || ""}&appointmentId=${pastApp.id}${selectedBranchId ? `&branchId=${selectedBranchId}` : ""}`,
      }
    }

    // Trường hợp chưa có lịch khám nào trong CSDL: Hiển thị Khám mới ban đầu
    return {
      hasAppointment: false,
      headerTag: "Khám bác sĩ chuyên khoa",
      badgeText: "Khám mới lần đầu",
      doctorDisplayName: "Đội ngũ Bác sĩ CKI - CKII VitaCare",
      doctorShortName: "Bác sĩ",
      specialtyName: "Hơn 12 chuyên khoa mũi nhọn",
      diagnosisLabel: "Tình trạng hồ sơ:",
      diagnosisText: "Chưa có lịch sử thăm khám (Khuyến nghị khám sàng lọc ban đầu)",
      dueDate: "Đặt lịch linh hoạt theo tuần",
      isUrgent: false,
      buttonText: "Chọn Bác sĩ & Đặt lịch khám",
      bookingUrl: `/bac-si${selectedBranchId ? `?branchId=${selectedBranchId}` : ""}`,
    }
  }, [profileAppointments, appointments, activeProfile, selectedBranchId])

  // 2. Dữ liệu Thẻ 2: Gói khám đề xuất cá nhân hóa (Ưu tiên kết quả AI/Redis cache)
  const preventiveCareCard = useMemo(() => {
    const allergies = activeProfile?.allergies || ""

    // Nếu đã có danh sách gói khám từ AI / Redis Cache
    if (aiPackages.length > 0) {
      const activePkg = aiPackages[selectedPkgIndex] || aiPackages[0]
      const priceFormatted = activePkg.price
        ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(activePkg.price)
        : undefined

      const targetUrl = `/dat-lich?flow=health-package&packageId=${activePkg.packageId}&profileId=${activeProfile?.id || ""}${selectedBranchId ? `&branchId=${selectedBranchId}` : ""}`

      return {
        packageId: activePkg.packageId,
        title: activePkg.name,
        specialtyName: activePkg.specialtyName,
        priceFormatted,
        clinicalReason: activePkg.clinicalReason,
        badge: activePkg.badge,
        priority: activePkg.priority,
        targetUrl,
        allergies,
        allPackages: aiPackages,
        isAiPowered: true,
      }
    }

    const age = activeProfile ? getAge(activeProfile.dateOfBirth) : 0
    const isElderly = age >= 55
    const isChild = age > 0 && age < 15

    const medHistory = (activeProfile?.medicalHistory || "").toLowerCase()
    const gender = (activeProfile?.gender || "").toLowerCase()
    const isFemale = gender === "female" || gender === "nữ" || gender === "nu"
    const height = activeProfile?.height ? Number(activeProfile.height) : 0
    const weight = activeProfile?.weight ? Number(activeProfile.weight) : 0
    const bmi = height > 50 && weight > 10 ? +(weight / ((height / 100) * (height / 100))).toFixed(1) : null

    // Tìm gói khám phù hợp trong danh mục thực tế từ CSDL
    let matchedPkg: HealthPackage | undefined
    let badge = "Khuyến nghị định kỳ"
    let clinicalReason = "Khuyến nghị kiểm tra định kỳ sức khỏe toàn diện mỗi 6 đến 12 tháng"

    // Ưu tiên 1: Tim mạch / Huyết áp / Mỡ máu / Đột quỵ
    if (
      medHistory.includes("huyết áp") ||
      medHistory.includes("tim mạch") ||
      medHistory.includes("mỡ máu") ||
      medHistory.includes("cholesterol") ||
      medHistory.includes("đột quỵ")
    ) {
      matchedPkg = packages.find(
        (p) => p.code === "PKG-CARDIO-SCREENING" || p.name.toLowerCase().includes("tim mạch")
      )
      badge = "Theo dõi Tim mạch - Huyết áp"
      clinicalReason = activeProfile?.medicalHistory
        ? `Tiền sử: ${activeProfile.medicalHistory} · Khuyến nghị đo điện tim ECG & siêu âm tim định kỳ`
        : "Khuyến nghị đánh giá nguy cơ tim mạch & chức năng tuần hoàn định kỳ"
    }
    // Ưu tiên 2: Đái tháo đường / Tiểu đường / Thể trạng BMI cao (rối loạn chuyển hóa)
    else if (
      medHistory.includes("đái tháo đường") ||
      medHistory.includes("tiểu đường") ||
      (bmi !== null && bmi >= 25)
    ) {
      matchedPkg =
        packages.find((p) => p.code === "PKG-CARDIO-SCREENING") ||
        packages.find((p) => p.code === "PKG-GENERAL-BASIC") ||
        packages.find((p) => p.name.toLowerCase().includes("tổng quát"))

      if (bmi !== null && bmi >= 25) {
        badge = "Theo dõi Chuyển hóa & BMI"
        clinicalReason = `Chỉ số BMI: ${bmi} (Nguy cơ chuyển hóa) · Khuyến nghị xét nghiệm đường huyết, lipid máu & tầm soát tổng quát`
      } else {
        badge = "Theo dõi Nội tiết & Chuyển hóa"
        clinicalReason = activeProfile?.medicalHistory
          ? `Tiền sử: ${activeProfile.medicalHistory} · Khuyến nghị kiểm tra đường huyết & tầm soát biến chứng định kỳ`
          : "Khuyến nghị theo dõi chỉ số đường huyết định kỳ"
      }
    }
    // Ưu tiên 3: Mắt / Thị lực / Cườm nước / Võng mạc
    else if (
      medHistory.includes("mắt") ||
      medHistory.includes("thị lực") ||
      medHistory.includes("cườm") ||
      medHistory.includes("cận") ||
      medHistory.includes("võng mạc")
    ) {
      if (isElderly || medHistory.includes("cườm") || medHistory.includes("võng mạc")) {
        matchedPkg =
          packages.find((p) => p.code === "PKG-EYE-CATARACT-SCREENING") ||
          packages.find((p) => p.code === "PKG-EYE-COMPREHENSIVE")
      } else {
        matchedPkg =
          packages.find((p) => p.code === "PKG-EYE-COMPREHENSIVE") ||
          packages.find((p) => p.code === "PKG-EYE-CATARACT-SCREENING")
      }
      badge = "Chăm sóc Mắt & Thị lực"
      clinicalReason = activeProfile?.medicalHistory
        ? `Tiền sử: ${activeProfile.medicalHistory} · Khuyến nghị đo thị lực & soi đáy mắt chuyên sâu`
        : "Khuyến nghị kiểm tra thị lực và tầm soát khúc xạ định kỳ"
    }
    // Ưu tiên 4: Nữ giới / Sức khỏe phụ nữ
    else if (isFemale) {
      matchedPkg =
        packages.find((p) => p.code === "PKG-WOMEN-WELLNESS") ||
        packages.find((p) => p.name.toLowerCase().includes("nữ"))
      badge = "Chăm sóc Sức khỏe Nữ"
      clinicalReason = "Khuyến nghị kiểm tra định kỳ sức khỏe phụ khoa & tầm soát chuyên sâu hàng năm"
    }
    // Ưu tiên 5: Người lớn tuổi (>= 55 tuổi)
    else if (isElderly) {
      matchedPkg =
        packages.find((p) => p.code === "PKG-CARDIO-SCREENING") ||
        packages.find((p) => p.code === "PKG-GENERAL-BASIC")
      badge = "Sức khỏe Người cao tuổi"
      clinicalReason = `Độ tuổi: ${age} tuổi · Khuyến nghị kiểm tra định kỳ tim mạch, huyết áp & chức năng chuyển hóa`
    }

    // Mặc định: Gói tổng quát cơ bản hoặc gói đầu tiên trong CSDL
    if (!matchedPkg && packages.length > 0) {
      matchedPkg =
        packages.find((p) => p.code === "PKG-GENERAL-BASIC") ||
        packages.find((p) => p.name.toLowerCase().includes("tổng quát")) ||
        packages[0]
      badge = "Khám Tổng Quát Định Kỳ"
      clinicalReason = "Khuyến nghị kiểm tra định kỳ sức khỏe toàn diện mỗi 6 đến 12 tháng"
    }

    const title = matchedPkg?.name || "Gói Khám Sức Khỏe Tổng Quát Toàn Diện"
    const priceFormatted = matchedPkg?.price
      ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(matchedPkg.price))
      : undefined

    const targetUrl = matchedPkg
      ? `/dat-lich?flow=health-package&packageId=${matchedPkg.id}&profileId=${activeProfile?.id || ""}${selectedBranchId ? `&branchId=${selectedBranchId}` : ""}`
      : `/dat-lich?flow=health-package&profileId=${activeProfile?.id || ""}${selectedBranchId ? `&branchId=${selectedBranchId}` : ""}`

    return {
      packageId: matchedPkg?.id,
      title,
      priceFormatted,
      clinicalReason,
      badge,
      targetUrl,
      allergies,
    }
  }, [activeProfile, packages, selectedBranchId, aiPackages, selectedPkgIndex])

  // Chỉ hiển thị khi đã đăng nhập và có dữ liệu hồ sơ
  if (!isAuthenticated || profiles.length === 0 || !activeProfile) {
    return null
  }

  const activeAge = getAge(activeProfile.dateOfBirth)

  return (
    <section className="bg-white py-6 border-b border-gray-100">
      <div className="container-luxury max-w-6xl mx-auto px-4 sm:px-6">
        {/* HEADER SECTION Y KHOA CHUẨN MỰC */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 tracking-tight flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-emerald-700 shrink-0 stroke-[1.8]" />
              <span>Kế hoạch theo dõi sức khỏe</span>
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Được cá nhân hóa theo hồ sơ lâm sàng & chỉ định từ đội ngũ bác sĩ VitaCare
            </p>
          </div>

          {/* BỘ CHỌN HỒ SƠ ĐA THÀNH VIÊN */}
          {profiles.length > 0 && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowProfileDropdown((prev) => !prev)}
                className="inline-flex items-center justify-between gap-2.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-800 hover:border-gray-300 hover:bg-gray-50/50 shadow-2xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="font-semibold text-gray-900">{activeProfile.fullName}</span>
                  <span className="text-gray-400 font-normal">
                    ({activeProfile.relationshipToAccount === "SELF" ? "Bản thân" : "Người thân"}
                    {activeAge > 0 ? ` · ${activeAge} tuổi` : ""})
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform ${showProfileDropdown ? "rotate-180" : ""}`}
                />
              </button>

              {/* Menu Dropdown */}
              {showProfileDropdown && (
                <div className="absolute right-0 mt-1.5 w-64 bg-white border border-gray-200 rounded-xl shadow-lg z-50 py-1.5 divide-y divide-gray-100">
                  <div className="px-3 py-1 text-[11px] font-medium text-gray-600 uppercase tracking-wider">
                    Chọn hồ sơ theo dõi
                  </div>
                  <div className="py-1">
                    {profiles.map((p) => {
                      const pAge = getAge(p.dateOfBirth)
                      const isSelected = p.id === activeProfile.id
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setActiveProfileId(p.id)
                            setShowProfileDropdown(false)
                          }}
                          className={`w-full text-left px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                            isSelected ? "bg-emerald-50 text-emerald-900 font-semibold" : "text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          <div>
                            <div className="font-medium text-gray-900">{p.fullName}</div>
                            <div className="text-[11px] text-gray-600">
                              {p.relationshipToAccount === "SELF" ? "Hồ sơ chính" : "Người thân"}
                              {pAge > 0 ? ` · ${pAge} tuổi` : ""}
                            </div>
                          </div>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-700" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* LƯỚI 2 THẺ KẾ HOẠCH THEO DÕI */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {/* THẺ 1: NHẮC HẸN TÁI KHÁM HOẶC KHÁM MỚI */}
          <div className="rounded-xl border border-emerald-200/70 border-l-4 border-l-emerald-600 bg-white p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between">
            <div className="space-y-3.5">
              {/* Tag trên cùng */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wide text-emerald-900">
                    {followUpCard.headerTag}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                  {followUpCard.badgeText}
                </span>
              </div>

              {/* Nội dung lâm sàng */}
              <div className="space-y-1.5 text-xs">
                <div className="text-slate-900 font-semibold text-sm">
                  {followUpCard.doctorDisplayName}
                  <span className="text-xs font-normal text-slate-500 block sm:inline sm:ml-2">
                    ({followUpCard.specialtyName})
                  </span>
                </div>

                <div className="text-slate-600 font-medium pt-0.5">
                  <span className="text-slate-500 font-normal">{followUpCard.diagnosisLabel} </span>
                  <span className="text-slate-800 font-medium">{followUpCard.diagnosisText}</span>
                </div>

                <div className="flex items-center gap-1.5 pt-1 text-slate-600">
                  <span className="text-slate-500">Thời gian:</span>
                  <span className="font-semibold text-slate-800">{followUpCard.dueDate}</span>
                  {followUpCard.isUrgent && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      Ưu đãi tái khám
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-4 mt-3 border-t border-slate-100">
              <Link
                href={followUpCard.bookingUrl}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs sm:text-sm shadow-2xs transition-colors"
              >
                <span>{followUpCard.buttonText}</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </Link>
            </div>
          </div>

          {/* THẺ 2: GÓI KHÁM ĐỀ XUẤT THEO HỒ SƠ (AI SEMANTIC & MULTI-SPECIALTY) */}
          <div className="rounded-xl border border-gray-200 hover:border-gray-300 bg-white p-5 shadow-2xs hover:shadow-xs transition-colors flex flex-col justify-between">
            <div className="space-y-3">
              {/* Tag trên cùng */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <FileHeart className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wide text-gray-800 flex items-center gap-1">
                    <span>Gói khám đề xuất</span>
                    {preventiveCareCard.isAiPowered && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.2 rounded">
                        <Sparkles className="w-3 h-3 text-emerald-600" />
                        AI Triage
                      </span>
                    )}
                  </span>
                </div>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                    preventiveCareCard.priority === "HIGH"
                      ? "text-rose-800 bg-rose-50 border-rose-200/80"
                      : "text-emerald-800 bg-emerald-50 border-emerald-200/80"
                  }`}
                >
                  {preventiveCareCard.badge}
                </span>
              </div>

              {/* Selector đa chuyên khoa (khi có nhiều gói được AI đề xuất) */}
              {preventiveCareCard.allPackages && preventiveCareCard.allPackages.length > 1 && (
                <div className="pt-0.5">
                  <div className="text-[11px] font-medium text-slate-500 mb-1.5 flex items-center justify-between">
                    <span>Chuyên khoa liên quan ({preventiveCareCard.allPackages.length}):</span>
                    <span className="text-[10px] text-emerald-700 font-medium">Bấm để chuyển gói</span>
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {preventiveCareCard.allPackages.map((pkg, idx) => (
                      <button
                        key={pkg.packageId}
                        type="button"
                        onClick={() => setSelectedPkgIndex(idx)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 shrink-0 ${
                          selectedPkgIndex === idx
                            ? "bg-emerald-700 text-white shadow-2xs font-semibold"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        <span>{pkg.specialtyName}</span>
                        {pkg.priority === "HIGH" && selectedPkgIndex !== idx && (
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Nội dung kiểm tra */}
              <div className="space-y-2 text-xs">
                <div>
                  <div className="text-slate-900 font-semibold text-sm line-clamp-2">
                    {preventiveCareCard.title}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {preventiveCareCard.priceFormatted && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-500">Chi phí:</span>
                        <span className="inline-block font-semibold text-emerald-700 bg-emerald-50/80 border border-emerald-200/70 px-2 py-0.5 rounded text-xs">
                          {preventiveCareCard.priceFormatted}
                        </span>
                      </div>
                    )}
                    {preventiveCareCard.specialtyName && (
                      <span className="text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        Khoa: {preventiveCareCard.specialtyName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-slate-600 font-medium pt-0.5">
                  <span className="text-slate-500 font-normal">Lý do đề xuất: </span>
                  <span className="text-slate-700">{preventiveCareCard.clinicalReason}</span>
                </div>

                {preventiveCareCard.allergies && !preventiveCareCard.allergies.toLowerCase().includes("không có") && (
                  <div className="text-[11px] font-medium text-amber-800 bg-amber-50/80 border border-amber-200/70 rounded-md px-2 py-1 flex items-center gap-1.5">
                    <span className="font-bold">Lưu ý dị ứng:</span>
                    <span>{preventiveCareCard.allergies}</span>
                  </div>
                )}

                <div className="flex items-center gap-1.5 pt-0.5 text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Duy trì theo dõi chỉ số sức khỏe định kỳ chủ động</span>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-4 mt-3 border-t border-slate-100">
              <Link
                href={preventiveCareCard.targetUrl}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-medium text-xs sm:text-sm transition-colors"
              >
                <span>{preventiveCareCard.priceFormatted ? `Đặt gói khám (${preventiveCareCard.priceFormatted})` : "Xem chi tiết & Đặt hẹn"}</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
