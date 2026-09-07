"use client"

import { RotateCcw, Stethoscope, MapPin, CheckCircle2, ShieldCheck } from "lucide-react"
import type { Doctor } from "../services/bookingService"
import { getDoctorName } from "../utils/bookingHelpers"

interface FollowupBannerProps {
  doctor: Doctor | null
  branchName: string
  diagnosis?: string
  lastVisitDate?: string
  onChangeDoctor?: () => void
}

export default function FollowupBanner({
  doctor,
  branchName,
  diagnosis,
  lastVisitDate,
  onChangeDoctor,
}: FollowupBannerProps) {
  if (!doctor) return null

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-500/80 bg-gradient-to-r from-[#f0fdf4] via-emerald-50/50 to-white p-4 sm:p-5 shadow-sm">
      {/* Decorative background watermark icon */}
      <RotateCcw className="absolute -right-4 -bottom-4 h-28 w-28 text-emerald-600/5 stroke-[1.2] pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Doctor & Followup Context */}
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white font-extrabold text-base shadow-sm">
            <Stethoscope className="h-6 w-6 stroke-[2]" />
            <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-xs border-2 border-white">
              <RotateCcw className="h-2.5 w-2.5 stroke-[3]" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-2xs">
                <CheckCircle2 className="h-3 w-3 stroke-[2.5]" />
                Lịch tái khám theo hẹn
              </span>
              {lastVisitDate && (
                <span className="text-[11px] text-emerald-900/80 font-medium">
                  Đợt khám trước: {lastVisitDate}
                </span>
              )}
            </div>

            <h4 className="mt-1 text-sm sm:text-base font-extrabold text-slate-900 truncate">
              Tái khám cùng {getDoctorName(doctor)}
            </h4>

            <div className="mt-1 flex items-center gap-3 text-xs text-slate-600 flex-wrap">
              <span className="font-semibold text-emerald-800">
                Khoa {doctor.specialtyName}
              </span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                {branchName}
              </span>
              {diagnosis && (
                <>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-500 italic truncate max-w-xs">
                    Chẩn đoán: {diagnosis}
                  </span>
                </>
              )}
            </div>

            <p className="mt-2 text-[11px] text-emerald-800 font-medium flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                Hệ thống tự động giữ đúng Bác sĩ điều trị và áp dụng <strong>gói Tái khám ưu đãi</strong> cho đợt theo dõi này.
              </span>
            </p>
          </div>
        </div>

        {/* Right: Action button to change doctor if requested */}
        {onChangeDoctor && (
          <div className="shrink-0 sm:self-center">
            <button
              type="button"
              onClick={onChangeDoctor}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-emerald-700 hover:border-emerald-300 transition shadow-2xs cursor-pointer"
            >
              <span>Đổi bác sĩ khác</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
