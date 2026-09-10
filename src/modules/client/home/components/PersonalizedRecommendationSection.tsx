"use client"

import React, { useEffect, useState, useMemo, useRef } from "react"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import {
  getMyAppointmentsAction,
  getPatientProfilesAction,
} from "@/modules/client/booking/actions/booking.actions"
import type { MyAppointment, PatientProfile } from "@/modules/client/booking/services/bookingService"
import {
  CalendarClock,
  ChevronDown,
  ArrowRight,
  Users,
  Video,
  Clock,
  Stethoscope,
  UserCheck,
} from "lucide-react"
import { useNavigationQuery } from "@/modules/client/directory/hooks/useDirectory"
import { getBranchSlug, getDoctorSlug, toSlug } from "@/common/utils/slug"
import { useBookingModalStore } from "@/modules/client/booking/stores/bookingModal.store"

interface PersonalizedRecommendationSectionProps {
  selectedBranchId?: string
}

export default function PersonalizedRecommendationSection({
  selectedBranchId,
}: PersonalizedRecommendationSectionProps) {
  const { isAuthenticated } = useAuth()
  const { openFollowupModal } = useBookingModalStore()
  const { data: navigation } = useNavigationQuery()
  const currentBranch = navigation?.branches?.find((b) => b.id === selectedBranchId)
  const branchSlug = currentBranch ? getBranchSlug(currentBranch) : (selectedBranchId || "")
  const [appointments, setAppointments] = useState<MyAppointment[]>([])
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [activeProfileId, setActiveProfileId] = useState<string>("")
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isAuthenticated) return

    let isMounted = true
    Promise.all([
      getMyAppointmentsAction(),
      getPatientProfilesAction(),
    ])
      .then(([appRes, profRes]) => {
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
      })
      .catch(() => { })

    return () => {
      isMounted = false
    }
  }, [isAuthenticated, selectedBranchId])

  // Đóng dropdown khi click ra ngoài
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

  // Hồ sơ bệnh nhân đang chọn
  const activeProfile = useMemo(() => {
    if (!isAuthenticated || profiles.length === 0) return null
    return profiles.find((p) => p.id === activeProfileId) || profiles[0]
  }, [isAuthenticated, profiles, activeProfileId])

  // Lịch sử khám của hồ sơ hiện tại
  const profileAppointments = useMemo(() => {
    if (!activeProfile) return []
    return appointments.filter((a) => a.patient?.id === activeProfile.id)
  }, [appointments, activeProfile])

  // Ca khám ĐÃ HOÀN TẤT gần nhất của hồ sơ hiện tại (chỉ khi hoàn tất mới có tái khám)
  const completedPastApp = useMemo(() => {
    return profileAppointments.find((a) => a.status === "COMPLETED" && a.doctor?.id)
  }, [profileAppointments])

  // Thẻ Tái khám theo hẹn: Chỉ xuất hiện khi bệnh nhân đã từng khám xong (COMPLETED)
  const followUpCard = useMemo(() => {
    if (!completedPastApp || !completedPastApp.doctor) {
      return null
    }

    let doctorClean = completedPastApp.doctor.fullName.replace(/^(Bác sĩ CKI|Bác sĩ CKII|Bác sĩ|BS\.|BS|\s)+/gi, "").trim()
    const doctorDisplayName = `BS. CKI ${doctorClean || completedPastApp.doctor.fullName}`
    const specialtyName = completedPastApp.service?.name || "Chuyên khoa khám"

    let dueDateFormatted = "Trong 7 ngày tới"
    if (completedPastApp.appointmentDate) {
      const appDate = new Date(completedPastApp.appointmentDate)
      if (!Number.isNaN(appDate.getTime())) {
        const targetDate = new Date(appDate.getTime() + 30 * 24 * 60 * 60 * 1000)
        dueDateFormatted = `Trước ${targetDate.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" })}`
      }
    }

    const doctorSlug = getDoctorSlug(completedPastApp.doctor)
    const specSlug = toSlug(specialtyName)
    const params = new URLSearchParams()
    params.set("flow", "followup")
    if (doctorSlug) params.set("doctor", doctorSlug)
    if (branchSlug) params.set("branch", branchSlug)
    if (specSlug) params.set("specialty", specSlug)
    params.set("diagnosis", "Tái khám định kỳ")
    const pId = activeProfile?.id || completedPastApp.patient?.id || ""
    if (pId) params.set("profileId", pId)
    if (completedPastApp.id) params.set("appointmentId", completedPastApp.id)

    return {
      doctorDisplayName,
      diagnosisText: completedPastApp.service?.name ? `Tái khám ${completedPastApp.service.name}` : "Tái khám theo phác đồ",
      dueDate: dueDateFormatted,
      bookingUrl: `/dat-lich?${params.toString()}`,
    }
  }, [completedPastApp, activeProfile, branchSlug])

  const activeAge = activeProfile ? getAge(activeProfile.dateOfBirth) : 0

  const services = [
    {
      id: "specialty",
      title: "Khám Chuyên Khoa",
      desc: "Hơn 12 chuyên khoa mũi nhọn (Tim mạch, Mắt, Nhi, Da liễu...)",
      tag: "Phổ biến",
      tagColor: "bg-emerald-50 text-[#0d6849]",
      icon: Stethoscope,
      iconColor: "bg-emerald-50 text-[#0d6849]",
      image: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=300&q=80",
      href: `/dat-lich?type=specialty${branchSlug ? `&branch=${branchSlug}` : ""}`,
      cta: "Đặt khám ngay",
    },
    {
      id: "doctor",
      title: "Khám Cùng Bác Sĩ",
      desc: "Chủ động chọn bác sĩ CKI - CKII theo học hàm và kinh nghiệm",
      tag: "Chuyên gia",
      tagColor: "bg-blue-50 text-blue-700",
      icon: UserCheck,
      iconColor: "bg-blue-50 text-blue-700",
      image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
      href: `/bac-si${branchSlug ? `?branch=${branchSlug}` : ""}`,
      cta: "Chọn bác sĩ",
    },
    {
      id: "online",
      title: "Tư Vấn Online",
      desc: "Gọi video 1:1 cùng bác sĩ, đọc kết quả xét nghiệm từ xa",
      tag: "24/7",
      tagColor: "bg-teal-50 text-teal-700",
      icon: Video,
      iconColor: "bg-teal-50 text-teal-700",
      image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=300&q=80",
      href: `/dat-lich?type=online-consultation${branchSlug ? `&branch=${branchSlug}` : ""}`,
      cta: "Tư vấn ngay",
    },
    {
      id: "followup",
      title: "Tái Khám",
      desc: followUpCard
        ? `${followUpCard.diagnosisText} · ${followUpCard.dueDate}`
        : "Đặt lịch tái khám với bác sĩ đã điều trị để theo dõi sức khỏe định kỳ",
      tag: followUpCard ? "Theo hẹn" : "Tái khám",
      tagColor: "bg-rose-50 text-rose-700",
      icon: CalendarClock,
      iconColor: "bg-rose-50 text-rose-700",
      image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=300&q=80",
      href: followUpCard?.bookingUrl || `/dat-lich?flow=followup${branchSlug ? `&branch=${branchSlug}` : ""}`,
      cta: "Đặt tái khám",
    },
    {
      id: "family",
      title: "Khám Gia Đình",
      desc: "Chăm sóc ông bà, cha mẹ và con nhỏ trên cùng một tài khoản",
      tag: "Giảm 25%",
      tagColor: "bg-purple-50 text-purple-700",
      icon: Users,
      iconColor: "bg-purple-50 text-purple-700",
      image: "https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=300&q=80",
      href: `/dat-lich?type=family${branchSlug ? `&branch=${branchSlug}` : ""}`,
      cta: "Xem gói gia đình",
    },
    {
      id: "after-hours",
      title: "Khám Ngoài Giờ",
      desc: "17:30 - 20:30 tiện lợi cho người bận rộn, không lo chờ đợi",
      tag: "Ngoài giờ",
      tagColor: "bg-amber-50 text-amber-800",
      icon: Clock,
      iconColor: "bg-amber-50 text-amber-800",
      image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=300&q=80",
      href: `/dat-lich?type=after-hours${branchSlug ? `&branch=${branchSlug}` : ""}`,
      cta: "Đặt ngoài giờ",
    },
  ]

  return (
    <section className="w-full py-12 sm:py-16">
      <div className="container-luxury">
        {/* HEADER SECTION: NHẸ NHÀNG, GỌN GÀNG */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Hình thức khám bệnh
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Dịch vụ Thăm khám &amp; Chăm sóc Sức khỏe
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Lựa chọn hình thức khám phù hợp để được phục vụ chu đáo nhất
            </p>
          </div>

          {/* BỘ CHỌN HỒ SƠ TINH TẾ */}
          {isAuthenticated && profiles.length > 0 && activeProfile ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowProfileDropdown((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>
                  Hồ sơ: <strong className="font-semibold text-slate-900">{activeProfile.fullName}</strong> {activeAge > 0 ? `(${activeAge}t)` : ""}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showProfileDropdown ? "rotate-180" : ""}`}
                />
              </button>

              {showProfileDropdown && (
                <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-lg z-50 py-1.5 divide-y divide-slate-100">
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Chọn hồ sơ thăm khám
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
                          className={`w-full text-left px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer ${isSelected ? "bg-emerald-50 text-emerald-900 font-semibold" : "text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                          <div>
                            <div className="font-medium text-slate-900">{p.fullName}</div>
                            <div className="text-[11px] text-slate-500">
                              {p.relationshipToAccount === "SELF" ? "Hồ sơ chính" : "Người thân"}
                              {pAge > 0 ? ` · ${pAge} tuổi` : ""}
                            </div>
                          </div>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* LƯỚI 6 KHỐI DỊCH VỤ CÂN ĐỐI, VỪA VẶN (2 HÀNG x 3 CỘT) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {services.map((item) => {
            const isFollowup = item.id === "followup"

            const cardContent = (
              <>
                {/* Thumbnail ảnh thực tế */}
                <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 shadow-2xs border border-slate-100 mt-0.5">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#0d6849] transition-colors truncate">
                        {item.title}
                      </h3>
                    </div>

                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-600 group-hover:text-emerald-700 transition-colors">
                    <span>{item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </>
            )

            if (isFollowup) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openFollowupModal()}
                  className="group flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer min-h-[120px] text-left w-full"
                >
                  {cardContent}
                </button>
              )
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className="group flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer min-h-[120px]"
              >
                {cardContent}
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
