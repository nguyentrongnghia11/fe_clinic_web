"use client"

import React, { useEffect, useId, useRef, useState } from "react"
import { Check, ChevronRight, Lock, X } from "lucide-react"
import type { Doctor, SpecialtyService } from "../../../services/bookingService"
import { money } from "../../../utils/bookingHelpers"
import { formatDoctorDisplayName } from "@/modules/client/doctors/components/DoctorCard"

export interface Step1PackageDoctorBlockProps {
  isStage1Complete: boolean
  isHealthPackage: boolean
  isDoctorFlow: boolean
  bookingFlow?: string
  facilityPackages: any[]
  healthPackage: any
  onSelectHealthPackage?: (pkg: any) => void
  selectedBranchId: string
  doctorsForSelection: Doctor[]
  doctor: Doctor | null
  setDoctor: React.Dispatch<React.SetStateAction<Doctor | null>>
  chooseDoctor?: (doc: Doctor) => void
  loadingDoctors: boolean
  visibleSpecialtyServices: SpecialtyService[]
  specialtyService: SpecialtyService | null
  setSpecialtyService: (srv: SpecialtyService | null) => void
  chooseDate: (dateStr: string) => void
}

export default function Step1PackageDoctorBlock({
  isStage1Complete,
  isHealthPackage,
  isDoctorFlow,
  bookingFlow,
  facilityPackages,
  healthPackage,
  onSelectHealthPackage,
  doctorsForSelection,
  doctor,
  setDoctor,
  chooseDoctor,
  loadingDoctors,
  visibleSpecialtyServices,
  specialtyService,
  setSpecialtyService,
  chooseDate,
}: Step1PackageDoctorBlockProps) {
  const isOnlineConsultation = bookingFlow === "online-consultation"
  const [isDoctorSelectorOpen, setIsDoctorSelectorOpen] = useState(false)
  const doctorSelectorRef = useRef<HTMLDivElement>(null)
  const doctorSelectorId = useId()

  useEffect(() => {
    if (!isDoctorSelectorOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (!doctorSelectorRef.current?.contains(event.target as Node)) setIsDoctorSelectorOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDoctorSelectorOpen(false)
        doctorSelectorRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
      }
      if (event.key === "Tab") {
        const buttons = doctorSelectorRef.current?.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')
        if (!buttons?.length) return
        const first = buttons[0], last = buttons[buttons.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener("pointerdown", closeOutside)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("pointerdown", closeOutside)
      document.removeEventListener("keydown", closeOnEscape)
      doctorSelectorRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
    }
  }, [isDoctorSelectorOpen])

  const getDocFee = (d: any) => {
    if (!d) return 200000
    if (isOnlineConsultation) {
      return Number(d.onlineConsultationFee ?? d.consultationFee ?? 0)
    }
    return Number(d.consultationFee ?? 0)
  }

  const getDocFormattedName = (d: any) => {
    if (!d) return "Bác sĩ"
    const rawName = d.displayName || `${d.firstName || ""} ${d.lastName || ""}`.trim() || d.fullName || "Bác sĩ"
    return formatDoctorDisplayName(rawName, d.academicRank)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold border transition-colors ${
              isStage1Complete
                ? "bg-slate-100 text-slate-700 border-slate-200"
                : "bg-slate-50 text-slate-400 border-slate-200"
            }`}
          >
            2
          </span>
          <h3
            className={`text-xs font-bold uppercase tracking-wider transition-colors ${
              isStage1Complete ? "text-slate-700" : "text-slate-400"
            }`}
          >
            {isHealthPackage
              ? "Chọn gói khám sức khỏe"
              : isOnlineConsultation
                ? "Chọn bác sĩ tư vấn trực tuyến"
                : isDoctorFlow
                  ? "Chọn bác sĩ khám"
                  : "Chọn gói dịch vụ khám"}
          </h3>
        </div>
      </div>

      {!isStage1Complete ? (
        <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded bg-slate-50/50 flex items-center justify-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            {isHealthPackage
              ? "Vui lòng chọn cơ sở phòng khám ở trên trước."
              : "Vui lòng chọn chuyên khoa và cơ sở phòng khám ở trên trước."}
          </span>
        </div>
      ) : isHealthPackage ? (
        /* ========================================================================= */
        /* HIỂN THỊ DANH SÁCH GÓI KHÁM SỨC KHỎE ĐỊNH KỲ                             */
        /* ========================================================================= */
        facilityPackages.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded bg-slate-50/50">
            Cơ sở này hiện chưa có gói khám định kỳ khả dụng. Vui lòng chọn cơ sở khác.
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {facilityPackages.map((pkg) => {
              const isSelected = healthPackage?.id === pkg.id
              return (
                <div
                  key={pkg.id}
                  onClick={() => {
                    if (onSelectHealthPackage) {
                      onSelectHealthPackage(pkg)
                    }
                    if (healthPackage?.id !== pkg.id) {
                      chooseDate("")
                    }
                  }}
                  className={`p-3 rounded transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border border-slate-200 bg-[#28a745]/[0.06]"
                      : "border border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="inline-block text-[9.5px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          Gói khám định kỳ
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2 mt-1">
                          {pkg.name}
                        </h4>
                      </div>
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 stroke-[1.75] mt-0.5" />
                      ) : (
                        <div className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                    </div>

                    {pkg.description && (
                      <p className="mt-2 text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                        {pkg.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-baseline justify-between">
                    <span className="text-[10px] text-slate-400 font-medium">Giá gói trọn gói:</span>
                    <span className={`text-sm font-black ${isSelected ? "text-emerald-700" : "text-slate-900"}`}>
                      {money(Number(pkg.price))}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : isDoctorFlow ? (
        /* ========================================================================= */
        /* HIỂN THỊ DANH SÁCH HOẶC BÁC SĨ ĐÃ CHỌN (KHI ĐẶT THEO BÁC SĨ)             */
        /* ========================================================================= */
        loadingDoctors ? (
          <div className="p-4 text-center text-xs text-slate-400 border border-slate-200 rounded bg-slate-50">
            Đang tải danh sách bác sĩ chuyên khoa...
          </div>
        ) : doctorsForSelection.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded bg-slate-50/50">
            Hiện chưa có bác sĩ trực tại cơ sở hoặc chuyên khoa đã chọn. Vui lòng chọn tiêu chí khác.
          </div>
        ) : (
          <div className="space-y-2.5 animate-in fade-in duration-200">
            <div ref={doctorSelectorRef} className="relative">
              <button
                type="button"
                aria-expanded={isDoctorSelectorOpen}
                aria-haspopup="dialog"
                aria-controls={isDoctorSelectorOpen ? doctorSelectorId : undefined}
                onClick={() => setIsDoctorSelectorOpen(open => !open)}
                className={`group relative flex w-full items-center justify-between rounded border border-slate-200 p-3 text-left outline-none transition-all focus-visible:ring-2 focus-visible:ring-emerald-600/20 cursor-pointer ${doctor ? "bg-[#28a745]/[0.06]" : "bg-white hover:border-slate-300"}`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="min-w-0">
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">{isOnlineConsultation ? "Bác sĩ tư vấn trực tuyến" : "Bác sĩ thăm khám"}</span>
                    <span className="mt-0.5 block truncate text-xs font-bold text-slate-900">{doctor ? getDocFormattedName(doctor) : "Chọn bác sĩ"}</span>
                    <span className="block text-[10px] text-slate-400">{doctor ? `${doctor.experienceYears ? `${doctor.experienceYears} năm kinh nghiệm • ` : ""}${money(getDocFee(doctor))} • Nhấn để đổi bác sĩ` : "Nhấn để chọn bác sĩ"}</span>
                  </span>
                </span>
                <ChevronRight className="ml-1.5 h-3.5 w-3.5 shrink-0 text-slate-400 transition-all group-hover:translate-x-0.5 group-hover:text-emerald-600" />
              </button>
              {isDoctorSelectorOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs" onClick={() => setIsDoctorSelectorOpen(false)}>
                  <div
                    id={doctorSelectorId}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={`${doctorSelectorId}-title`}
                    className="flex max-h-[85dvh] w-full max-w-2xl flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-2xl"
                    onClick={event => event.stopPropagation()}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <h3 id={`${doctorSelectorId}-title`} className="text-sm font-bold text-slate-900">Chọn bác sĩ {isOnlineConsultation ? "tư vấn trực tuyến" : "thăm khám"}</h3>
                      <button type="button" autoFocus aria-label="Đóng danh sách bác sĩ" onClick={() => setIsDoctorSelectorOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"><X className="h-4 w-4" /></button>
                    </div>
                  <div className="grid min-h-0 gap-2.5 overflow-y-auto overscroll-contain p-1 sm:grid-cols-2">
                    {doctorsForSelection.map(doc => {
                      const selected = doctor?.id === doc.id
                      const name = getDocFormattedName(doc)
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            if (chooseDoctor) chooseDoctor(doc)
                            else setDoctor(doc)
                            if (doctor?.id !== doc.id) chooseDate("")
                            setIsDoctorSelectorOpen(false)
                          }}
                          className={`rounded border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/20 cursor-pointer ${selected ? "border-emerald-500 bg-white shadow-xs" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"}`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700">
                              <span>{name.trim().split(" ").slice(-2).map(word => word[0]).join("") || "BS"}</span>
                              {doc.avatarUrl && <img src={doc.avatarUrl} alt="" className="absolute inset-0 h-full w-full object-cover" onError={event => { event.currentTarget.style.display = "none" }} />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-900">{name}</p>
                              <p className="mt-0.5 text-[11px] text-slate-500">{doc.experienceYears ? `${doc.experienceYears} năm kinh nghiệm` : "Bác sĩ chuyên khoa"}</p>
                            </div>
                            {selected && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
                          </div>
                          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-1 border-t border-slate-100 pt-2">
                            <span className="text-[10px] text-slate-500">{isOnlineConsultation ? "Phí tư vấn trực tuyến:" : "Phí khám chuyên gia:"}</span>
                            <span className="text-sm font-bold text-slate-900">{money(getDocFee(doc))}</span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        )
      ) : (
        /* ========================================================================= */
        /* HIỂN THỊ GÓI DỊCH VỤ KHÁM (KHI ĐẶT THEO CHUYÊN KHOA)                      */
        /* ========================================================================= */
        visibleSpecialtyServices.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded bg-slate-50/50">
            Hiện chưa có gói dịch vụ khám cho chuyên khoa này tại cơ sở đã chọn. Vui lòng chọn cơ sở khác.
          </div>
        ) : (
          <div className="space-y-2.5 animate-in fade-in duration-200">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {visibleSpecialtyServices.map((service) => {
                const isSelected = specialtyService?.id === service.id
                return (
                  <div
                    key={service.id}
                    onClick={() => {
                      setSpecialtyService(service)
                      if (specialtyService?.id !== service.id) {
                        chooseDate("")
                      }
                      setDoctor((current: Doctor | null) =>
                        current ? { ...current, consultationFee: service.price } : current
                      )
                    }}
                    className={`p-3 rounded transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border border-slate-200 bg-[#28a745]/[0.06]"
                        : "border border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h4 className="font-bold text-xs text-slate-900 truncate">
                            {service.name}
                          </h4>
                        </div>
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 stroke-[1.75]" />
                        ) : (
                          <div className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </div>

                      <p className="mt-1 text-[11px] text-slate-500 leading-normal line-clamp-2">
                        {service.description ||
                          "Dành cho người bệnh đã có sổ khám hoặc tái khám định kỳ theo chỉ định của bác sĩ."}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-baseline justify-between">
                      <span className="text-[10px] text-slate-400">Chi phí dự kiến:</span>
                      <span className={`text-xs sm:text-sm font-black text-slate-900`}>
                        {money(service.price)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      )}
    </div>
  )
}
