"use client"

import React from "react"
import { Activity, Stethoscope, ChevronRight, MapPin } from "lucide-react"

export interface Step1SpecialtyBranchBlockProps {
  isHealthPackage: boolean
  specialty: string
  selectedSpecialtyId: string
  onOpenSpecialtyModal: () => void
  selectedBranchId: string
  branchName: (id: string) => string
  appointmentBranches: any[]
  directory: any
  distancesMap?: Record<string, { distanceKm: number | null; formattedDistance: string }>
  nearestBranchId?: string | null
  onOpenBranchModal: () => void
}

export default function Step1SpecialtyBranchBlock({
  isHealthPackage,
  specialty,
  selectedSpecialtyId: _selectedSpecialtyId,
  onOpenSpecialtyModal,
  selectedBranchId,
  branchName,
  appointmentBranches,
  directory,
  distancesMap = {},
  nearestBranchId,
  onOpenBranchModal,
}: Step1SpecialtyBranchBlockProps) {
  const currentBranchName = (selectedBranchId && branchName(selectedBranchId)) || ""
  const isBranchSelected = Boolean(selectedBranchId && currentBranchName)

  const currentBranchAddress = selectedBranchId
    ? directory?.branches?.find((b: any) => b.id === selectedBranchId)?.address ||
      appointmentBranches?.find((b: any) => b.id === selectedBranchId)?.address ||
      ""
    : ""

  const branchDist = selectedBranchId ? distancesMap[selectedBranchId] : null
  const isNearestBranch = selectedBranchId && selectedBranchId === nearestBranchId

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            1
          </span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {isHealthPackage ? "Cơ sở y tế & Hình thức khám" : "Chuyên khoa & Cơ sở y tế thăm khám"}
          </h3>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {/* CARD 1: CHUYÊN KHOA HOẶC HÌNH THỨC GÓI KHÁM */}
        {isHealthPackage ? (
          <div className="relative flex items-center justify-between p-3 rounded-lg border border-emerald-500 bg-white shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Activity className="h-4 w-4 stroke-[2]" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Hình thức đặt khám
                </span>
                <span className="block text-xs font-bold text-slate-900 truncate mt-0.5">
                  Gói khám sức khỏe toàn diện
                </span>
                <span className="block text-[10px] text-emerald-700 font-medium truncate">
                  Tầm soát chuyên sâu & xét nghiệm đa dịch vụ
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-md border border-emerald-200">
              Gói khám
            </span>
          </div>
        ) : (
          <div
            onClick={onOpenSpecialtyModal}
            className={`relative flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer group ${
              specialty ? "border border-emerald-500 bg-white shadow-xs" : "border border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg ${
                  specialty ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                }`}
              >
                <Stethoscope className="h-4 w-4 stroke-[2]" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Chuyên khoa khám bệnh
                </span>
                <span className="block text-xs font-bold text-slate-900 truncate mt-0.5">
                  {specialty || "Chọn chuyên khoa"}
                </span>
                <span className="block text-[10px] text-slate-400 truncate">
                  {specialty ? "Nhấn để đổi chuyên khoa" : "Nhấn để chọn chuyên khoa"}
                </span>
              </div>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1.5 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        )}

        {/* CARD 2: CƠ SỞ Y TẾ */}
        <div
          onClick={onOpenBranchModal}
          className={`relative flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer group ${
            isBranchSelected
              ? "border border-emerald-500 bg-white shadow-xs"
              : "border border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg ${
                isBranchSelected ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
              }`}
            >
              <MapPin className="h-4 w-4 stroke-[2]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Cơ sở tiếp nhận
                </span>
                {branchDist && branchDist.distanceKm !== null && (
                  <span
                    className={`rounded px-1.5 py-0.2 text-[8.5px] font-bold ${
                      isNearestBranch
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {branchDist.formattedDistance}
                  </span>
                )}
              </div>
              <span className="block text-xs font-bold text-slate-900 truncate mt-0.5">
                {currentBranchName || "Chọn cơ sở phòng khám"}
              </span>
              <span className="block text-[10px] text-slate-400 truncate">
                {currentBranchAddress || (isBranchSelected ? "Nhấn để đổi cơ sở" : "Nhấn để chọn cơ sở")}
              </span>
            </div>
          </div>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1.5 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </div>
  )
}
