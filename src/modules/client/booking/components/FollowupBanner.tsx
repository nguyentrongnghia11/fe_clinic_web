"use client"

import { Stethoscope, MapPin, Info } from "lucide-react"
import type { Doctor } from "../services/bookingService"
import { getDoctorName } from "../utils/bookingHelpers"

interface FollowupBannerProps {
  doctor: Doctor | null
  branchName: string
  diagnosis?: string
  lastVisitDate?: string
}

export default function FollowupBanner({
  doctor,
  branchName,
  diagnosis,
  lastVisitDate,
}: FollowupBannerProps) {
  if (!doctor) return null

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs">
      <div className="flex items-start gap-3.5 min-w-0">
        {/* Clean doctor avatar or subtle medical initial */}
        {doctor.avatarUrl ? (
          <img
            src={doctor.avatarUrl}
            alt={getDoctorName(doctor)}
            className="h-11 w-11 shrink-0 rounded-full object-cover border border-slate-200"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-slate-600 font-semibold text-sm">
            {doctor.firstName?.[0] || (
              <Stethoscope className="h-5 w-5 text-slate-500" strokeWidth={1.75} />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h4 className="text-sm sm:text-base font-bold text-slate-900 truncate">
            Tái khám cùng {getDoctorName(doctor)}
          </h4>

          <div className="mt-1 flex items-center gap-2.5 text-xs text-slate-600 flex-wrap">
            <span className="font-medium text-slate-700">
              Khoa {doctor.specialtyName}
            </span>
            <span className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              {branchName}
            </span>
            {lastVisitDate && (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500">
                  Đợt khám trước: {lastVisitDate}
                </span>
              </>
            )}
            {diagnosis && (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500 truncate max-w-xs">
                  Chẩn đoán: {diagnosis}
                </span>
              </>
            )}
          </div>

          <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>
              Hệ thống tự động giữ đúng Bác sĩ điều trị và áp dụng gói Tái khám ưu đãi cho đợt theo dõi này.
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
