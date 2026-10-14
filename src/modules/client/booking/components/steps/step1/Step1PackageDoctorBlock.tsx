"use client"

import React, { useState } from "react"
import { Check, Info, Lock, RotateCcw, X } from "lucide-react"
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
  selectedBranchId,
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
  const [isChangingDoctor, setIsChangingDoctor] = useState(false)

  const getDocFee = (d: any) => {
    if (!d) return 200000
    if (isOnlineConsultation) {
      return Number(d.onlineConsultationFee || d.consultationFee || 200000)
    }
    return Number(d.consultationFee || 200000)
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
        <div className="p-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/50 flex items-center justify-center gap-1.5">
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
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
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
                  className={`p-3 rounded-lg transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border border-emerald-500 bg-white shadow-xs"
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
          <div className="p-4 text-center text-xs text-slate-400 border border-slate-200 rounded-lg bg-slate-50">
            Đang tải danh sách bác sĩ chuyên khoa...
          </div>
        ) : doctor && !isChangingDoctor ? (
          /* ======================================================================= */
          /* KHI ĐÃ CHỌN: CHỈ HIỂN THỊ DUY NHẤT BÁC SĨ ĐÃ CHỌN                       */
          /* ======================================================================= */
          <div className="p-3.5 sm:p-4 rounded-xl border border-[#28a745] bg-[#28a745]/5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-extrabold text-sm shrink-0 overflow-hidden border border-[#28a745] shadow-2xs">
                {doctor.avatarUrl ? (
                  <img src={doctor.avatarUrl} alt={getDocFormattedName(doctor)} className="h-full w-full object-cover" />
                ) : (
                  getDocFormattedName(doctor).trim().split(" ").slice(-2).map((w: string) => w[0]).join("") || "BS"
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {getDocFormattedName(doctor)}
                  </h4>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#28a745]/10 text-[#218838] border border-[#28a745]/30">
                    <Check className="w-3 h-3 text-[#28a745] stroke-[2.5]" />
                    Đã chọn
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {doctor.experienceYears ? `${doctor.experienceYears} năm kinh nghiệm` : "Bác sĩ chuyên khoa"}
                  {doctor.specialtyName ? ` • ${doctor.specialtyName}` : ""}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[11px] text-slate-500">
                    {isOnlineConsultation ? "Phí tư vấn trực tuyến:" : "Phí khám chuyên gia:"}
                  </span>
                  <span className="text-sm sm:text-base font-black text-[#218838]">
                    {money(getDocFee(doctor))}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsChangingDoctor(true)}
              className="self-end sm:self-center shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#28a745]/40 bg-white hover:bg-[#28a745]/10 text-[#218838] text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#28a745]" />
              <span>Đổi bác sĩ khác</span>
            </button>
          </div>
        ) : doctorsForSelection.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
            Hiện chưa có bác sĩ trực tại cơ sở hoặc chuyên khoa đã chọn. Vui lòng chọn tiêu chí khác.
          </div>
        ) : (
          <div className="space-y-2.5 animate-in fade-in duration-200">
            {isChangingDoctor && (
              <div className="flex items-center justify-between pb-1 px-0.5">
                <span className="text-xs font-semibold text-slate-600">
                  Chọn bác sĩ khác từ danh sách bên dưới:
                </span>
                <button
                  type="button"
                  onClick={() => setIsChangingDoctor(false)}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hủy đổi</span>
                </button>
              </div>
            )}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {doctorsForSelection.map((doc) => {
                const isSelected = doctor?.id === doc.id
                const docFormattedName = getDocFormattedName(doc)
                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      if (chooseDoctor) {
                        chooseDoctor(doc)
                      } else {
                        setDoctor(doc)
                      }
                      if (doctor?.id !== doc.id) {
                        chooseDate("")
                      }
                      setIsChangingDoctor(false)
                    }}
                    className={`p-3 rounded-lg transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border border-[#28a745] bg-[#28a745]/5 shadow-xs"
                        : "border border-slate-200 bg-white hover:border-[#28a745]/60 hover:bg-[#28a745]/5"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-extrabold text-[11px] shrink-0 overflow-hidden border ${isSelected ? "border-[#28a745]" : "border-slate-200"}`}>
                            {doc.avatarUrl ? (
                              <img src={doc.avatarUrl} alt={docFormattedName} className="h-full w-full object-cover" />
                            ) : (
                              docFormattedName.trim().split(" ").slice(-2).map((w: string) => w[0]).join("") || "BS"
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs text-slate-900 truncate">
                              {docFormattedName}
                            </h4>
                            <p className="text-[10px] text-slate-400 truncate">
                              {doc.experienceYears
                                ? `${doc.experienceYears} năm kinh nghiệm`
                                : "Bác sĩ chuyên khoa"}
                            </p>
                          </div>
                        </div>
                        {isSelected ? (
                          <div className="h-5 w-5 rounded-full bg-[#28a745] text-white flex items-center justify-center shrink-0 shadow-2xs">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          </div>
                        ) : (
                          <div className="h-5 w-5 shrink-0" />
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-baseline justify-between">
                      <span className="text-[10px] text-slate-400">
                        {isOnlineConsultation ? "Phí tư vấn trực tuyến:" : "Phí khám chuyên gia:"}
                      </span>
                      <span className={`text-xs sm:text-sm font-black ${isSelected ? "text-[#218838]" : "text-slate-900"}`}>
                        {money(getDocFee(doc))}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {!doctor && (
              <div className="p-2.5 rounded-lg border border-dashed border-emerald-200/80 bg-emerald-50/40 text-center text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
                <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>
                  {isOnlineConsultation
                    ? "Bấm chọn bác sĩ tư vấn ở trên để mở lịch ngày và giờ tiếp đón trực tuyến."
                    : "Bấm chọn bác sĩ phụ trách ở trên để mở lịch ngày và giờ tiếp đón."}
                </span>
              </div>
            )}
          </div>
        )
      ) : (
        /* ========================================================================= */
        /* HIỂN THỊ GÓI DỊCH VỤ KHÁM (KHI ĐẶT THEO CHUYÊN KHOA)                      */
        /* ========================================================================= */
        visibleSpecialtyServices.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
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
                    className={`p-3 rounded-lg transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border border-emerald-500 bg-white shadow-xs"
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
                      <span className={`text-xs sm:text-sm font-black ${isSelected ? "text-emerald-700" : "text-slate-900"}`}>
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
