"use client"

import { User, Plus, Check } from "lucide-react"
import type { PatientProfile } from "../../../services/bookingService"
import { isSelfProfile } from "../../../utils/bookingHelpers"

export interface Step3ProfileGridProps {
  profiles: PatientProfile[]
  visibleProfiles: PatientProfile[]
  selectedProfileId: string
  setSelectedProfileId: (id: string) => void
  profileGroup: "self" | "relative"
  setProfileGroup: (group: "self" | "relative") => void
  pending: boolean
  onAddNewProfile: (relationship: "SELF" | "OTHER") => void
  onViewProfile: (profile: PatientProfile) => void
}

export default function Step3ProfileGrid({
  profiles,
  visibleProfiles,
  selectedProfileId,
  setSelectedProfileId,
  profileGroup,
  setProfileGroup,
  pending,
  onAddNewProfile,
  onViewProfile,
}: Step3ProfileGridProps) {
  return (
    <div className="space-y-4">
      {/* Loading skeleton */}
      {pending && !profiles.length && (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded bg-slate-100" />
          ))}
        </div>
      )}

      {/* Empty profiles prompt */}
      {!pending && !profiles.length && (
        <div className="rounded border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
          <User className="mx-auto h-8 w-8 text-slate-350" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Chưa có hồ sơ bệnh nhân nào</p>
          <p className="mt-1 text-xs text-slate-500">Tạo hồ sơ đầu tiên để tiếp tục đặt lịch khám bệnh.</p>
          <button
            type="button"
            onClick={() => onAddNewProfile("SELF")}
            className="mt-4 inline-flex items-center gap-1.5 rounded border border-slate-200 bg-[#28a745]/10 px-4 py-2 text-xs font-bold text-[#218838] shadow-2xs hover:bg-[#28a745]/15 hover:border-slate-200 transition cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#28a745]" />
            Tạo hồ sơ bản thân
          </button>
        </div>
      )}

      {/* Profile Cards Grid */}
      {profiles.length > 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {visibleProfiles.map((p) => {
              const isSelected = selectedProfileId === p.id
              const self = isSelfProfile(p)
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProfileId(p.id)}
                  className={`group relative rounded p-3 sm:p-3.5 text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border border-slate-200 bg-[#28a745]/[0.06]"
                      : "border border-slate-200/90 bg-white hover:border-slate-200 hover:shadow-xs"
                  }`}
                >
                  {/* Hàng 1: Avatar, Họ tên, Badge quan hệ, SĐT, Giới tính, Tuổi & Nút Chi tiết + Checkmark */}
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded text-xs font-bold transition shadow-2xs ${
                          isSelected
                            ? "bg-[#28a745] text-white"
                            : "bg-[#28a745]/10 text-[#28a745] group-hover:bg-[#28a745]/15"
                        }`}
                      >
                        {p.fullName
                          .trim()
                          .split(/\s+/)
                          .slice(-2)
                          .map((part: string) => part[0])
                          .join("")
                          .toUpperCase() || "BN"}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-slate-900 leading-tight">
                            {p.fullName}
                          </span>
                          <span
                            className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              self
                                ? "bg-[#28a745]/15 text-[#218838] border border-slate-200"
                                : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {self
                              ? "Bản thân"
                              : p.relationshipToAccount === "CHILD"
                              ? "Con"
                              : p.relationshipToAccount === "PARENT"
                              ? "Cha / Mẹ"
                              : p.relationshipToAccount === "SPOUSE"
                              ? "Vợ / Chồng"
                              : p.relationshipToAccount === "GUARDIAN"
                              ? "Người giám hộ"
                              : "Người thân"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
                          {p.phoneNumber || "Chưa có SĐT"}
                          {p.gender && ` · ${p.gender === "MALE" ? "Nam" : p.gender === "FEMALE" ? "Nữ" : "Khác"}`}
                          {p.dateOfBirth && (() => {
                            const dob = new Date(p.dateOfBirth)
                            if (Number.isNaN(dob.getTime())) return null
                            const age = Math.abs(new Date(Date.now() - dob.getTime()).getUTCFullYear() - 1970)
                            return ` · ${age} tuổi`
                          })()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onViewProfile(p)
                        }}
                        className="text-[11px] font-semibold text-[#28a745] hover:text-[#218838] hover:underline px-1.5 py-1 rounded cursor-pointer"
                      >
                        Chi tiết
                      </button>
                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                          isSelected
                            ? "border-slate-200 bg-[#28a745] text-white shadow-2xs"
                            : "border-slate-300 bg-white group-hover:border-slate-200"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>
                  </div>

                  {/* Hàng 2: Thông tin định danh & hành chính */}
                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-600">
                    {p.nationalId && (
                      <span className="inline-flex items-center gap-1">
                        <span className="text-slate-400">CCCD:</span>
                        <span className="font-mono font-medium text-slate-800">{p.nationalId}</span>
                      </span>
                    )}

                    {p.healthInsuranceNumber && (
                      <span className="inline-flex items-center gap-1">
                        <span className="text-slate-400">BHYT:</span>
                        <span className="font-mono font-medium text-slate-800">{p.healthInsuranceNumber}</span>
                      </span>
                    )}

                    {p.dateOfBirth && (
                      <span className="inline-flex items-center gap-1">
                        <span className="text-slate-400">Ngày sinh:</span>
                        <span className="font-medium text-slate-700">
                          {new Date(p.dateOfBirth).toLocaleDateString("vi-VN")}
                        </span>
                      </span>
                    )}

                    {(p.provinceName || p.address) && (
                      <span className="flex w-full min-w-0 items-start gap-1">
                        <span className="shrink-0 text-slate-400">Địa chỉ:</span>
                        <span className="min-w-0 break-words font-medium text-slate-700">{p.address || p.provinceName}</span>
                      </span>
                    )}

                    {p.bloodGroup && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        Nhóm máu: {p.bloodGroup}
                      </span>
                    )}

                    {p.allergies && (
                      <span
                        className="max-w-full whitespace-normal break-words px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-amber-50 text-amber-800 border border-amber-200"
                        title={p.allergies}
                      >
                        ⚠️ Dị ứng: {p.allergies}
                      </span>
                    )}

                    {p.medicalHistory && (
                      <span
                        className="max-w-full whitespace-normal break-words px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-blue-50 text-blue-800 border border-blue-200"
                        title={p.medicalHistory}
                      >
                        Bệnh nền: {p.medicalHistory}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Add profile card button */}
            {profileGroup === "relative" ? (
              <button
                type="button"
                onClick={() => onAddNewProfile("OTHER")}
                className="group flex flex-col items-center justify-center gap-1.5 rounded border-2 border-dashed border-slate-200 bg-slate-50/40 p-3 text-center transition-all duration-150 hover:border-slate-200 hover:bg-[#28a745]/10 min-h-[90px] cursor-pointer"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded bg-white text-[#28a745] shadow-xs border border-slate-200/80 group-hover:border-slate-200 group-hover:bg-[#28a745] group-hover:text-white transition-all">
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 group-hover:text-[#218838] transition-colors">
                    Thêm hồ sơ người thân
                  </p>
                  <p className="text-[10.5px] text-slate-400">Đăng ký khám cho người thân</p>
                </div>
              </button>
            ) : (
              visibleProfiles.length === 0 && (
                <button
                  type="button"
                  onClick={() => onAddNewProfile("SELF")}
                  className="group flex flex-col items-center justify-center gap-2.5 rounded border-2 border-dashed border-slate-200 bg-slate-50/40 p-5 text-center transition-all duration-150 hover:border-slate-200 hover:bg-[#28a745]/10 min-h-[140px] cursor-pointer"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded bg-white text-[#28a745] shadow-xs border border-slate-200/80 group-hover:border-slate-200 group-hover:bg-[#28a745] group-hover:text-white transition-all">
                    <Plus className="h-5 w-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 group-hover:text-[#218838] transition-colors">
                      Tạo hồ sơ bản thân
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">Đăng ký hồ sơ chính</p>
                  </div>
                </button>
              )
            )}
          </div>

          {/* Banner shortcut to relative booking if currently in self tab */}
          {profileGroup === "self" && visibleProfiles.length > 0 && (
            <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setProfileGroup("relative")
                  const firstRelative = profiles.find((p) => !isSelfProfile(p))
                  if (firstRelative) setSelectedProfileId(firstRelative.id)
                  else {
                    setSelectedProfileId("")
                    onAddNewProfile("OTHER")
                  }
                }}
                className="font-semibold text-slate-700 underline underline-offset-2 hover:text-slate-900 cursor-pointer"
              >
                Chọn hồ sơ người thân để đặt khám.
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
