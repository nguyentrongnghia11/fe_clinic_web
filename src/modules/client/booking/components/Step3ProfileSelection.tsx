"use client"

import React, { useMemo } from "react"
import { ChevronLeft, User, Users, Plus, Check, Activity } from "lucide-react"
import { Button } from "../../common/components/ui/Button"
import DocumentCodeScanner from "./DocumentCodeScanner"
import type { ScannedDocument } from "../utils/documentQrParser"
import type { PatientProfile, Doctor, SpecialtyService, TimeSlot as Slot } from "../services/bookingService"
import type { HealthPackage, HealthPackageSchedule } from "@/modules/client/directory/types/directory.types"
import { isSelfProfile, formatDate, formatTime, money, getDoctorName } from "../utils/bookingHelpers"

export interface Step3ProfileSelectionProps {
  profiles: PatientProfile[]
  selectedProfileId: string
  setSelectedProfileId: (id: string) => void
  profileGroup: "self" | "relative"
  setProfileGroup: (group: "self" | "relative") => void
  showNewProfile: boolean
  setShowNewProfile: (show: boolean) => void
  newProfile: {
    fullName: string
    dateOfBirth: string
    gender: "MALE" | "FEMALE" | "OTHER" | ""
    phoneNumber: string
    relationshipToAccount: string
    nationalId: string
    healthInsuranceNumber: string
    provinceCode: string
    provinceName: string
    districtCode: string
    districtName: string
    wardCode: string
    wardName: string
    streetAddress: string
    ethnicity: string
    nationality: string
    occupation: string
    guardianName: string
    guardianPhone: string
    guardianRelationship: string
    medicalHistory: string
    allergies: string
    bloodGroup: string
    height: string | number
    weight: string | number
  }
  setNewProfile: React.Dispatch<React.SetStateAction<Step3ProfileSelectionProps["newProfile"]>>
  createProfile: () => void
  pending: boolean
  handleScannedDocument: (data: ScannedDocument) => void
  onViewProfile: (profile: PatientProfile) => void
  provincesList: Array<{ code: string; name: string }>
  wardsList: Array<{ code: string; name: string }>
  handleProvinceChange: (code: string) => void
  handleWardChange: (code: string) => void
  // Aside summary props
  doctor: Doctor | null
  specialty: string
  specialtyService: SpecialtyService | null
  isHealthPackage: boolean
  healthPackage: HealthPackage | null
  selectedBranchId: string
  directory: any
  date: string
  time: string
  slots: Slot[]
  choosesDoctor: boolean
  branchName?: (bId: string) => string
  healthPackageSchedule?: HealthPackageSchedule | null
  healthPackageSlot?: { startTime: string; endTime: string } | null
}

export default function Step3ProfileSelection({
  profiles,
  selectedProfileId,
  setSelectedProfileId,
  profileGroup,
  setProfileGroup,
  showNewProfile,
  setShowNewProfile,
  newProfile,
  setNewProfile,
  createProfile,
  pending,
  handleScannedDocument,
  onViewProfile,
  provincesList,
  wardsList,
  handleProvinceChange,
  handleWardChange,
  doctor,
  specialty,
  specialtyService,
  isHealthPackage,
  healthPackage,
  selectedBranchId,
  directory,
  date,
  time,
  slots,
  choosesDoctor,
  branchName,
  healthPackageSchedule,
  healthPackageSlot,
}: Step3ProfileSelectionProps) {
  const visibleProfiles = useMemo(() => {
    if (profileGroup === "self") return profiles.filter((p) => isSelfProfile(p))
    return profiles.filter((p) => !isSelfProfile(p))
  }, [profiles, profileGroup])

  const isMinor = useMemo(() => {
    if (!newProfile.dateOfBirth) return false
    const dob = new Date(newProfile.dateOfBirth)
    if (Number.isNaN(dob.getTime())) return false
    const ageDiffMs = Date.now() - dob.getTime()
    const ageDate = new Date(ageDiffMs)
    return Math.abs(ageDate.getUTCFullYear() - 1970) < 15
  }, [newProfile.dateOfBirth])

  return (
    <div className={`grid gap-6 ${showNewProfile ? "grid-cols-1 w-full" : "lg:grid-cols-[1fr_320px] items-stretch"}`}>
      {/* LEFT: Profile selection / Create profile view */}
      <div className={showNewProfile ? "w-full" : "rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between shadow-xs h-full"}>
        <div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            {showNewProfile ? (
              <div className="flex items-center justify-between w-full">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Thêm hồ sơ mới</h2>
                  <p className="mt-0.5 text-xs text-slate-400">Nhập thông tin hành chính theo chuẩn Bộ Y tế.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewProfile(false)}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Quay lại</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Chọn hồ sơ khám bệnh</h2>
                  <p className="mt-0.5 text-xs text-slate-500 font-medium">Vui lòng chọn hồ sơ bệnh nhân cho lịch hẹn này.</p>
                </div>

                {/* Luxury Segmented Control Tab */}
                <div className="inline-flex p-1 rounded-xl bg-slate-100/90 border border-slate-200/60 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileGroup("self")
                      const selfProfile = profiles.find((p) => isSelfProfile(p))
                      if (selfProfile) setSelectedProfileId(selfProfile.id)
                    }}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      profileGroup === "self"
                        ? "bg-white text-slate-900 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <User className={`h-4 w-4 shrink-0 ${profileGroup === "self" ? "text-emerald-600" : "text-slate-400"}`} />
                    <span className="whitespace-nowrap">Bản thân</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        profileGroup === "self"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {profiles.filter((p) => isSelfProfile(p)).length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileGroup("relative")
                      const currentIsRelative = profiles.some((p) => p.id === selectedProfileId && !isSelfProfile(p))
                      if (!currentIsRelative) {
                        const firstRelative = profiles.find((p) => !isSelfProfile(p))
                        if (firstRelative) setSelectedProfileId(firstRelative.id)
                        else setSelectedProfileId("")
                      }
                    }}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      profileGroup === "relative"
                        ? "bg-white text-slate-900 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Users className={`h-4 w-4 shrink-0 ${profileGroup === "relative" ? "text-emerald-600" : "text-slate-400"}`} />
                    <span className="whitespace-nowrap">Người thân</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        profileGroup === "relative"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {profiles.filter((p) => !isSelfProfile(p)).length}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="pt-5 flex-1">
            {/* Loading skeleton */}
            {pending && !profiles.length && !showNewProfile && (
              <div className="grid gap-4 sm:grid-cols-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
                ))}
              </div>
            )}

            {/* Empty profiles prompt */}
            {!pending && !profiles.length && !showNewProfile && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
                <User className="mx-auto h-8 w-8 text-slate-350" />
                <p className="mt-3 text-sm font-semibold text-slate-700">Chưa có hồ sơ bệnh nhân nào</p>
                <p className="mt-1 text-xs text-slate-500">Tạo hồ sơ đầu tiên để tiếp tục đặt lịch khám bệnh.</p>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewProfile(true)
                    setNewProfile((v) => ({ ...v, relationshipToAccount: "SELF" }))
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Tạo hồ sơ bản thân
                </button>
              </div>
            )}

            {/* Profile Cards Grid */}
            {!showNewProfile && profiles.length > 0 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {visibleProfiles.map((p) => {
                    const isSelected = selectedProfileId === p.id
                    const self = isSelfProfile(p)
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedProfileId(p.id)}
                        className={`group relative rounded-xl p-3 sm:p-3.5 text-left transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "border-2 border-emerald-600 bg-emerald-50/25 shadow-2xs ring-1 ring-emerald-500/15"
                            : "border border-slate-200/90 bg-white hover:border-emerald-300 hover:shadow-2xs"
                        }`}
                      >
                        {/* Hàng 1: Avatar, Họ tên, Badge quan hệ, SĐT, Giới tính, Tuổi & Nút Chi tiết + Checkmark */}
                        <div className="flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition shadow-2xs ${
                                isSelected
                                  ? "bg-emerald-600 text-white"
                                  : "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100"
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
                                  className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                    self
                                      ? "bg-emerald-100/90 text-emerald-800 border border-emerald-200/80"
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
                              className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline px-1.5 py-1 rounded cursor-pointer"
                            >
                              Chi tiết
                            </button>
                            <div
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                                isSelected
                                  ? "border-emerald-600 bg-emerald-600 text-white shadow-2xs"
                                  : "border-slate-300 bg-white group-hover:border-emerald-400"
                              }`}
                            >
                              {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                            </div>
                          </div>
                        </div>

                        {/* Hàng 2: Thông tin định danh & hành chính (gọn gàng, liền mạch) */}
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
                              <span className="font-medium text-slate-700">{new Date(p.dateOfBirth).toLocaleDateString("vi-VN")}</span>
                            </span>
                          )}

                          {(p.provinceName || p.address) && (
                            <span className="inline-flex items-center gap-1 truncate max-w-full">
                              <span className="text-slate-400">Địa chỉ:</span>
                              <span className="font-medium text-slate-700 truncate">{p.address || p.provinceName}</span>
                            </span>
                          )}

                          {p.bloodGroup && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              Nhóm máu: {p.bloodGroup}
                            </span>
                          )}

                          {p.allergies && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-amber-50 text-amber-800 border border-amber-200 truncate max-w-[200px]" title={p.allergies}>
                              ⚠️ Dị ứng: {p.allergies}
                            </span>
                          )}

                          {p.medicalHistory && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-blue-50 text-blue-800 border border-blue-200 truncate max-w-[200px]" title={p.medicalHistory}>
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
                      onClick={() => {
                        setShowNewProfile(true)
                        setNewProfile((v) => ({ ...v, relationshipToAccount: "OTHER" }))
                      }}
                      className="group flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/40 p-3 text-center transition-all duration-150 hover:border-emerald-500 hover:bg-emerald-50/20 min-h-[90px] cursor-pointer"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-xs border border-slate-200/80 group-hover:border-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                        <Plus className="h-4 w-4 stroke-[2.5]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-800 transition-colors">Thêm hồ sơ người thân</p>
                        <p className="text-[10.5px] text-slate-400">Đăng ký khám cho người thân</p>
                      </div>
                    </button>
                  ) : (
                    visibleProfiles.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewProfile(true)
                          setNewProfile((v) => ({ ...v, relationshipToAccount: "SELF" }))
                        }}
                        className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/40 p-5 text-center transition-all duration-150 hover:border-emerald-500 hover:bg-emerald-50/20 min-h-[140px] cursor-pointer"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-xs border border-slate-200/80 group-hover:border-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                          <Plus className="h-5 w-5 stroke-[2.5]" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-800 transition-colors">Tạo hồ sơ bản thân</p>
                          <p className="mt-0.5 text-[11px] text-slate-400">Đăng ký hồ sơ chính</p>
                        </div>
                      </button>
                    )
                  )}
                </div>

                {/* Banner shortcut to relative booking if currently in self tab */}
                {profileGroup === "self" && visibleProfiles.length > 0 && (
                  <div className="mt-5 flex items-center justify-between p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/70 text-xs">
                    <div className="flex items-center gap-2.5 text-slate-600">
                      <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Cần đặt lịch hẹn khám cho bố mẹ, con cái hoặc người thân?</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileGroup("relative")
                        const firstRelative = profiles.find((p) => !isSelfProfile(p))
                        if (firstRelative) setSelectedProfileId(firstRelative.id)
                        else {
                          setSelectedProfileId("")
                          setShowNewProfile(true)
                          setNewProfile((v) => ({ ...v, relationshipToAccount: "OTHER" }))
                        }
                      }}
                      className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline shrink-0 cursor-pointer ml-2 whitespace-nowrap"
                    >
                      Chuyển sang Người thân →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Create profile form: Clean, Luxury, Structured 3-Section Form */}
            {showNewProfile && (
              <div className="space-y-5">
                {/* 1. Smart Scanner Card */}
                <DocumentCodeScanner onScanned={handleScannedDocument} />

                {/* 2. Group 1: Thông tin cá nhân & Hành chính */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs">
                      1
                    </span>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Thông tin cá nhân & Liên hệ</h3>
                  </div>

                  <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
                    {/* Họ và tên */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Họ và tên <span className="text-red-500">*</span></span>
                      <input
                        value={newProfile.fullName}
                        onChange={(e) => setNewProfile((value) => ({ ...value, fullName: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                        placeholder="Họ và tên đầy đủ"
                      />
                    </label>

                    {/* Số điện thoại */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Số điện thoại <span className="text-red-500">*</span></span>
                      <input
                        type="tel"
                        value={newProfile.phoneNumber}
                        onChange={(e) => setNewProfile((value) => ({ ...value, phoneNumber: e.target.value.replace(/\D/g, "").slice(0, 11) }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition font-mono shadow-2xs"
                        placeholder="090..."
                      />
                    </label>

                    {/* Ngày sinh */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Ngày sinh <span className="text-red-500">*</span></span>
                      <input
                        type="date"
                        max={new Date().toISOString().slice(0, 10)}
                        value={newProfile.dateOfBirth}
                        onChange={(e) => setNewProfile((value) => ({ ...value, dateOfBirth: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                      />
                    </label>

                    {/* Giới tính */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Giới tính <span className="text-red-500">*</span></span>
                      <select
                        value={newProfile.gender}
                        onChange={(e) => setNewProfile((value) => ({ ...value, gender: e.target.value as typeof value.gender }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                      >
                        <option value="">Chọn giới tính</option>
                        <option value="MALE">Nam</option>
                        <option value="FEMALE">Nữ</option>
                        <option value="OTHER">Khác</option>
                      </select>
                    </label>

                    {/* Mối quan hệ */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Mối quan hệ <span className="text-red-500">*</span></span>
                      <select
                        value={newProfile.relationshipToAccount}
                        onChange={(e) => setNewProfile((value) => ({ ...value, relationshipToAccount: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                      >
                        <option value="SELF">Bản thân</option>
                        <option value="CHILD">Con</option>
                        <option value="PARENT">Cha / mẹ</option>
                        <option value="SPOUSE">Vợ / chồng</option>
                        <option value="OTHER">Người thân khác</option>
                      </select>
                    </label>

                    {/* Nghề nghiệp */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Nghề nghiệp</span>
                      <input
                        value={newProfile.occupation}
                        onChange={(e) => setNewProfile((value) => ({ ...value, occupation: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                        placeholder="Nhân viên văn phòng, Học sinh..."
                      />
                    </label>
                  </div>
                </div>

                {/* 3. Group 2: Định danh y tế & Bảo hiểm */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs">
                      2
                    </span>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Định danh y tế & Bảo hiểm</h3>
                  </div>

                  <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
                    {/* CCCD */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>
                        Số CCCD / Hộ chiếu {!isMinor ? <span className="text-red-500">*</span> : <span className="text-slate-400 font-normal text-[11px]">(Trẻ em không bắt buộc)</span>}
                      </span>
                      <input
                        inputMode="numeric"
                        maxLength={12}
                        value={newProfile.nationalId}
                        onChange={(e) => setNewProfile((value) => ({ ...value, nationalId: e.target.value.replace(/\D/g, "").slice(0, 12) }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition font-mono shadow-2xs"
                        placeholder={!isMinor ? "12 chữ số CCCD (bắt buộc)" : "12 chữ số (nếu có)"}
                      />
                    </label>

                    {/* BHYT */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Mã BHYT / BHXH</span>
                      <input
                        value={newProfile.healthInsuranceNumber}
                        onChange={(e) => setNewProfile((value) => ({ ...value, healthInsuranceNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15) }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition font-mono shadow-2xs"
                        placeholder="15 ký tự"
                      />
                    </label>

                    {/* Dân tộc */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Dân tộc</span>
                      <input
                        value={newProfile.ethnicity}
                        onChange={(e) => setNewProfile((value) => ({ ...value, ethnicity: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                        placeholder="Kinh, Tày, Thái..."
                      />
                    </label>

                    {/* Quốc tịch */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Quốc tịch</span>
                      <input
                        value={newProfile.nationality}
                        onChange={(e) => setNewProfile((value) => ({ ...value, nationality: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                        placeholder="Việt Nam"
                      />
                    </label>
                  </div>
                </div>

                {/* 4. Group 3: Địa chỉ cư trú */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs">
                      3
                    </span>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Địa chỉ cư trú</h3>
                  </div>

                  <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
                    {/* Tỉnh / Thành phố */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Tỉnh / Thành phố <span className="text-red-500">*</span></span>
                      <select
                        value={newProfile.provinceCode}
                        onChange={(e) => handleProvinceChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                      >
                        <option value="">Chọn Tỉnh/Thành</option>
                        {provincesList.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
                      </select>
                    </label>

                    {/* Phường / Xã */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Phường / Xã <span className="text-red-500">*</span></span>
                      <select
                        value={newProfile.wardCode}
                        disabled={!newProfile.provinceCode}
                        onChange={(e) => handleWardChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition disabled:bg-slate-50 disabled:cursor-not-allowed shadow-2xs"
                      >
                        <option value="">Chọn Phường/Xã</option>
                        {wardsList.map((w) => <option key={w.code} value={w.code}>{w.name}</option>)}
                      </select>
                    </label>

                    {/* Địa chỉ chi tiết */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700 sm:col-span-2">
                      <span>Địa chỉ cụ thể (Số nhà, tên đường, xóm...) <span className="text-red-500">*</span></span>
                      <input
                        value={newProfile.streetAddress}
                        onChange={(e) => setNewProfile((value) => ({ ...value, streetAddress: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none transition shadow-2xs"
                        placeholder="Số nhà, đường, thôn/xóm..."
                      />
                    </label>
                  </div>
                </div>

                {/* 5. Giám hộ nếu dưới 15 tuổi */}
                {isMinor && (
                  <div className="rounded-2xl border border-amber-200/80 bg-amber-50/30 p-5 shadow-2xs space-y-3.5">
                    <div>
                      <p className="text-xs font-bold text-amber-950">Thông tin người giám hộ (Bệnh nhân dưới 15 tuổi)</p>
                      <p className="text-[11px] text-amber-800/80 mt-0.5 font-medium">Quy định y tế bắt buộc khai báo người bảo hộ đối với bệnh nhân dưới 15 tuổi.</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className="space-y-1 text-xs font-semibold text-slate-700">
                        <span>Họ tên giám hộ <span className="text-red-500">*</span></span>
                        <input
                          value={newProfile.guardianName}
                          onChange={(e) => setNewProfile((value) => ({ ...value, guardianName: e.target.value }))}
                          className="w-full rounded-xl border border-amber-200/80 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-amber-500 outline-none"
                          placeholder="Họ tên"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-700">
                        <span>SĐT giám hộ <span className="text-red-500">*</span></span>
                        <input
                          type="tel"
                          value={newProfile.guardianPhone}
                          onChange={(e) => setNewProfile((value) => ({ ...value, guardianPhone: e.target.value.replace(/\D/g, "").slice(0, 11) }))}
                          className="w-full rounded-xl border border-amber-200/80 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-amber-500 outline-none font-mono"
                          placeholder="SĐT"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-700">
                        <span>Quan hệ <span className="text-red-500">*</span></span>
                        <select
                          value={newProfile.guardianRelationship}
                          onChange={(e) => setNewProfile((value) => ({ ...value, guardianRelationship: e.target.value }))}
                          className="w-full rounded-xl border border-amber-200/80 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-amber-500 outline-none"
                        >
                          <option value="">Chọn quan hệ</option>
                          <option value="FATHER">Cha (Bố)</option>
                          <option value="MOTHER">Mẹ</option>
                          <option value="GRANDPARENT">Ông / bà</option>
                          <option value="SIBLING">Anh / chị / em</option>
                          <option value="OTHER">Khác</option>
                        </select>
                      </label>
                    </div>
                  </div>
                )}

                {/* 5. Thông tin sức khỏe & Tiền sử bệnh lý (Tùy chọn) */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-emerald-600" />
                        <span>Thông tin thể trạng & Tiền sử sức khỏe</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                        Không bắt buộc · Giúp bác sĩ nắm bắt tiền sử y khoa và đưa ra chẩn đoán chính xác hơn
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded">
                      Tùy chọn
                    </span>
                  </div>

                  {/* Thể trạng & Nhóm máu */}
                  <div className="grid gap-3 sm:grid-cols-3">
                    {/* Chiều cao */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Chiều cao (cm)</span>
                      <input
                        type="number"
                        min="30"
                        max="250"
                        value={newProfile.height || ""}
                        onChange={(e) => setNewProfile((val) => ({ ...val, height: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 outline-none"
                        placeholder="Ví dụ: 170"
                      />
                    </label>

                    {/* Cân nặng */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Cân nặng (kg)</span>
                      <input
                        type="number"
                        min="2"
                        max="300"
                        step="0.5"
                        value={newProfile.weight || ""}
                        onChange={(e) => setNewProfile((val) => ({ ...val, weight: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 outline-none"
                        placeholder="Ví dụ: 65"
                      />
                    </label>

                    {/* Nhóm máu */}
                    <label className="space-y-1 text-xs font-semibold text-slate-700">
                      <span>Nhóm máu</span>
                      <select
                        value={newProfile.bloodGroup || ""}
                        onChange={(e) => setNewProfile((val) => ({ ...val, bloodGroup: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 outline-none"
                      >
                        <option value="">Chưa xác định</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    </label>
                  </div>

                  {/* Tính toán BMI trực quan nếu có đủ chiều cao & cân nặng */}
                  {(() => {
                    const h = Number(newProfile.height)
                    const w = Number(newProfile.weight)
                    if (h > 50 && w > 10) {
                      const bmi = +(w / ((h / 100) * (h / 100))).toFixed(1)
                      let badge = { text: "Thể trạng bình thường", color: "text-emerald-700 bg-emerald-50 border-emerald-200" }
                      if (bmi < 18.5) badge = { text: "Thiếu cân", color: "text-sky-700 bg-sky-50 border-sky-200" }
                      else if (bmi >= 23 && bmi < 25) badge = { text: "Thừa cân nhẹ (Tiền béo phì)", color: "text-amber-700 bg-amber-50 border-amber-200" }
                      else if (bmi >= 25) badge = { text: "Béo phì", color: "text-rose-700 bg-rose-50 border-rose-200" }

                      return (
                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                          <span className="text-slate-500 font-medium">Chỉ số BMI ước tính:</span>
                          <span className="font-bold text-slate-900 font-mono text-sm">{bmi}</span>
                          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${badge.color}`}>
                            {badge.text}
                          </span>
                        </div>
                      )
                    }
                    return null
                  })()}

                  {/* Tiền sử bệnh lý */}
                  <div className="space-y-1.5">
                    <label className="space-y-1 text-xs font-semibold text-slate-700 block">
                      <span>Tiền sử bệnh lý mạn tính</span>
                      <textarea
                        rows={2}
                        value={newProfile.medicalHistory || ""}
                        onChange={(e) => setNewProfile((val) => ({ ...val, medicalHistory: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 outline-none resize-none"
                        placeholder="Ví dụ: Tăng huyết áp 3 năm, Đái tháo đường type 2..."
                      />
                    </label>
                    {/* Chip chọn nhanh bệnh lý */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] text-slate-400 font-medium mr-1">Gợi ý chọn nhanh:</span>
                      {[
                        "Tăng huyết áp",
                        "Đái tháo đường",
                        "Tim mạch",
                        "Đau dạ dày / Trào ngược",
                        "Hen suyễn",
                        "Thoái hóa khớp",
                        "Rối loạn mỡ máu",
                        "Viêm gan B",
                      ].map((item) => {
                        const isSelected = (newProfile.medicalHistory || "").includes(item)
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => {
                              setNewProfile((prev) => {
                                const cur = prev.medicalHistory || ""
                                if (cur.includes(item)) {
                                  const updated = cur.replace(new RegExp(`(^|,\\s*)${item}`, "g"), "").replace(/^,\s*/, "").trim()
                                  return { ...prev, medicalHistory: updated }
                                } else {
                                  const updated = cur ? `${cur}, ${item}` : item
                                  return { ...prev, medicalHistory: updated }
                                }
                              })
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer border ${
                              isSelected
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            {isSelected ? `✓ ${item}` : `+ ${item}`}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Tiền sử dị ứng */}
                  <div className="space-y-1.5">
                    <label className="space-y-1 text-xs font-semibold text-slate-700 block">
                      <span>Tiền sử dị ứng (Thuốc, thức ăn, thời tiết...)</span>
                      <textarea
                        rows={2}
                        value={newProfile.allergies || ""}
                        onChange={(e) => setNewProfile((val) => ({ ...val, allergies: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 outline-none resize-none"
                        placeholder="Ví dụ: Dị ứng Penicillin, dị ứng hải sản..."
                      />
                    </label>
                    {/* Chip chọn nhanh dị ứng */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] text-slate-400 font-medium mr-1">Gợi ý chọn nhanh:</span>
                      {[
                        "Không có tiền sử dị ứng",
                        "Kháng sinh Penicillin / Amoxicillin",
                        "Kháng viêm NSAID (Aspirin, Ibuprofen)",
                        "Hải sản / Tôm cua",
                        "Phấn hoa / Bụi nhà",
                        "Thuốc cản quang / Thuốc tê",
                      ].map((item) => {
                        const isSelected = (newProfile.allergies || "").includes(item)
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => {
                              setNewProfile((prev) => {
                                if (item === "Không có tiền sử dị ứng") {
                                  return { ...prev, allergies: "Không có tiền sử dị ứng" }
                                }
                                let cur = (prev.allergies || "").replace("Không có tiền sử dị ứng", "").trim()
                                if (cur.includes(item)) {
                                  const updated = cur.replace(new RegExp(`(^|,\\s*)${item}`, "g"), "").replace(/^,\s*/, "").trim()
                                  return { ...prev, allergies: updated }
                                } else {
                                  const updated = cur ? `${cur}, ${item}` : item
                                  return { ...prev, allergies: updated }
                                }
                              })
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer border ${
                              isSelected
                                ? "bg-amber-100 text-amber-900 border-amber-300 font-semibold"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            {isSelected ? `✓ ${item}` : `+ ${item}`}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* 6. Form Footer Actions */}
                <div className="mt-8 pt-5 border-t border-slate-200/80 flex items-center justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={() => setShowNewProfile(false)}
                    className="text-slate-600 hover:text-slate-900"
                  >
                    ← Hủy bỏ
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    disabled={pending}
                    onClick={createProfile}
                    isLoading={pending}
                    className="px-7"
                  >
                    Lưu hồ sơ bệnh nhân
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>{/* end LEFT */}

      {/* RIGHT: Unified Service & Pricing Card (Image Match) - Ẩn khi thêm hồ sơ mới */}
      {!showNewProfile && (
        <aside className="rounded-2xl border border-emerald-200/80 bg-[#f1f6eb] p-5 shadow-xs flex flex-col justify-between h-full space-y-4">
          <div className="space-y-3.5">
            {/* Header: Avatar, Badge, Name, Specialty */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-xs">
                {isHealthPackage ? "GK" : choosesDoctor ? "BS" : "DV"}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-white/90 border border-emerald-200 px-2 py-0.5 rounded">
                  {isHealthPackage
                    ? "Gói khám sức khỏe"
                    : choosesDoctor
                    ? "Bác sĩ chuyên khoa"
                    : "Dịch vụ chuyên khoa"}
                </span>
                <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">
                  {isHealthPackage
                    ? healthPackage?.name
                    : choosesDoctor
                    ? getDoctorName(doctor)
                    : specialtyService?.name || "Khám chuyên khoa"}
                </h4>
                {!isHealthPackage && doctor && (
                  <p className="text-xs text-slate-600 font-medium mt-0.5">Khoa {doctor.specialtyName}</p>
                )}
              </div>
            </div>

            {/* Time & Location details with green vertical accent bar */}
            <div className="pt-3 border-t border-emerald-600/15 space-y-2.5 text-xs">
              <div className="pl-3 border-l-2 border-emerald-600">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800/80 block">
                  Thời gian khám
                </span>
                <strong className="text-emerald-950 font-bold text-sm block mt-0.5">
                  {isHealthPackage && healthPackageSlot
                    ? `${formatTime(healthPackageSlot.startTime)} – ${formatTime(healthPackageSlot.endTime)}`
                    : time
                    ? `${time}${slots.find((slot) => slot.startTime === time)?.endTime ? ` – ${slots.find((slot) => slot.startTime === time)?.endTime}` : ""}`
                    : "Chưa chọn giờ"}
                </strong>
                <span className="text-emerald-800 text-[11px] block">
                  {isHealthPackage && healthPackageSchedule?.examDate
                    ? formatDate(healthPackageSchedule.examDate, true)
                    : date
                    ? formatDate(date, true)
                    : "Chưa chọn ngày"}
                </span>
              </div>

              <div className="pl-3 border-l-2 border-emerald-600">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800/80 block">
                  Cơ sở & Địa điểm
                </span>
                <span className="font-semibold text-slate-900 block">
                  {branchName
                    ? branchName(isHealthPackage ? healthPackage?.branchId || "" : doctor?.branchId || selectedBranchId)
                    : directory?.branches?.find((b: any) => b.id === (isHealthPackage ? healthPackage?.branchId : doctor?.branchId || selectedBranchId))?.name || "VitaCare Trung tâm"}
                </span>
                <span className="text-slate-600 text-[11px] block mt-0.5">
                  {isHealthPackage && healthPackageSchedule?.room?.name
                    ? healthPackageSchedule.room.name
                    : slots.find((slot) => slot.startTime === time)?.room?.name || "Phòng khám Tim mạch 103"}
                </span>
              </div>
            </div>
          </div>

          {/* Pricing breakdown & VAT footer */}
          <div className="pt-3.5 border-t border-emerald-600/20 flex-1 flex flex-col justify-between">
            <div>
              <h4 className="pb-2 text-xs font-bold uppercase tracking-wider text-emerald-900">Chi phí Dự kiến</h4>
              <dl className="mt-2 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-emerald-900/70">
                    {isHealthPackage ? "Phí gói khám" : "Phí khám chuyên khoa"}
                  </dt>
                  <dd className="font-semibold text-slate-900">
                    {money(
                      isHealthPackage
                        ? Number(healthPackage?.price || 0)
                        : specialtyService?.price ?? doctor?.consultationFee ?? 0
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-emerald-900/70">Phí dịch vụ</dt>
                  <dd className="font-semibold text-slate-900">{money(0)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 border-t border-emerald-600/20 pt-2.5 mt-2">
                  <dt className="font-bold text-slate-900 text-sm">Tổng cộng</dt>
                  <dd className="text-lg font-extrabold text-emerald-800">
                    {money(
                      isHealthPackage
                        ? Number(healthPackage?.price || 0)
                        : specialtyService?.price ?? doctor?.consultationFee ?? 0
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-3 pt-2 border-t border-emerald-600/15 text-center">
              <p className="text-[11px] text-emerald-800/70">Đã bao gồm VAT nếu có · Thanh toán an toàn</p>
            </div>
          </div>
        </aside>
      )}
    </div>
  )
}
