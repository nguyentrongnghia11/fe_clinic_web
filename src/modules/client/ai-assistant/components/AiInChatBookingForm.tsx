"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Calendar, Clock, Loader2, MapPin, UserCheck, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import {
  getBookingInit,
  getBookingSlots,
  getPatientProfiles,
} from "../../booking/services/bookingService"
import type { BookingPreferences, CalculatedSlot, PatientProfile } from "../../booking/models/booking.model"
import type { DoctorCardRecommendation, PackageCardRecommendation } from "../models/aiAssistant.model"

export type InChatBookingTarget =
  | { type: "package"; pkg: PackageCardRecommendation; preferences?: BookingPreferences }
  | { type: "doctor"; doctor: DoctorCardRecommendation; preferences?: BookingPreferences }

export interface AiInChatBookingFormProps {
  target: InChatBookingTarget
  profiles?: PatientProfile[]
  loadingProfiles?: boolean
  disabled?: boolean
  onCancel: () => void
  onSubmit: (queryMessage: string, selectedProfileId?: string) => void
}

const PACKAGE_METHODS = [
  { code: "SPECIALTY_EXAM", label: "Khám chuyên khoa trong giờ" },
  { code: "AFTER_HOURS", label: "Khám ngoài giờ" },
]

const DOCTOR_METHODS = [
  { code: "CONSULTATION", label: "Khám trực tiếp với bác sĩ" },
  { code: "ONLINE_CONSULTATION", label: "Tư vấn trực tuyến" },
]

const formatTodayOffset = (offsetDays: number): string => {
  const date = new Date(Date.now() + offsetDays * 86_400_000)
  return date.toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" })
}

export default function AiInChatBookingForm({
  target,
  profiles: profilesProp,
  loadingProfiles: loadingProfilesProp,
  disabled = false,
  onCancel,
  onSubmit,
}: AiInChatBookingFormProps) {
  const { isAuthenticated } = useAuth()
  const today = useMemo(() => formatTodayOffset(0), [])

  const initialBranches = useMemo(() => {
    if (target.type === "doctor") {
      return target.doctor.branchId
        ? [{ id: String(target.doctor.branchId), name: target.doctor.branchName }]
        : []
    }
    return (target.pkg.branches || []).map((b) => ({ id: String(b.id), name: b.name }))
  }, [target])

  const preferredBranchId = target.preferences?.branchId ? String(target.preferences.branchId) : ""
  const [branches, setBranches] = useState(initialBranches)
  const [branchId, setBranchId] = useState(
    (preferredBranchId && initialBranches.some((b) => b.id === preferredBranchId) ? preferredBranchId : "")
    || initialBranches[0]?.id
    || "",
  )

  const allMethodOptions = target.type === "doctor" ? DOCTOR_METHODS : PACKAGE_METHODS
  const fixedMethod = target.type === "doctor"
    ? target.doctor.bookingMethodCode || ""
    : (target.pkg.bookingMethodCode && PACKAGE_METHODS.some((m) => m.code === target.pkg.bookingMethodCode)
      ? target.pkg.bookingMethodCode
      : "")
  const methodOptions = fixedMethod
    ? allMethodOptions.filter((m) => m.code === fixedMethod)
    : allMethodOptions
  const [methodCode, setMethodCode] = useState(fixedMethod || methodOptions[0].code)

  const [selectedDate, setSelectedDate] = useState(target.preferences?.date || "")

  const [slots, setSlots] = useState<CalculatedSlot[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [selectedStartTime, setSelectedStartTime] = useState("")

  const [localProfiles, setLocalProfiles] = useState<PatientProfile[]>([])
  const [localLoadingProfiles, setLocalLoadingProfiles] = useState(false)
  const [profileId, setProfileId] = useState("")
  const profiles = profilesProp ?? localProfiles
  const loadingProfiles = loadingProfilesProp ?? localLoadingProfiles

  useEffect(() => {
    if (initialBranches.length > 0) return
    let active = true
    void getBookingInit()
      .then((res) => {
        if (!active || !res?.branches?.length) return
        const list = res.branches.map((b) => ({ id: String(b.id), name: b.name }))
        setBranches(list)
        if (list.length > 0) setBranchId((prev) => prev || list[0].id)
      })
      .catch(() => {})
    return () => { active = false }
  }, [initialBranches])

  useEffect(() => {
    if (profilesProp !== undefined || !isAuthenticated) return
    let active = true
    setLocalLoadingProfiles(true)
    void getPatientProfiles("")
      .then((list) => {
        if (!active) return
        setLocalProfiles(list)
      })
      .catch(() => {})
      .finally(() => { if (active) setLocalLoadingProfiles(false) })
    return () => { active = false }
  }, [isAuthenticated, profilesProp])

  useEffect(() => {
    if (profiles.length === 0) return
    setProfileId((prev) => {
      if (prev && profiles.some((p) => p.id === prev)) return prev
      const main = profiles.find((p) => p.isMainProfile || p.relationshipToAccount === "SELF") || profiles[0]
      return main.id
    })
  }, [profiles])

  useEffect(() => {
    if (!branchId || !methodCode || !selectedDate) {
      setSlots([])
      setSelectedStartTime("")
      return
    }
    let active = true
    setLoadingSlots(true)
    setSelectedStartTime("")
    void getBookingSlots({
      branchId,
      bookingMethodCode: methodCode,
      ...(target.type === "doctor"
        ? { doctorId: target.doctor.id }
        : { servicePackageId: target.pkg.id }),
      date: selectedDate,
    })
      .then((res) => {
        if (!active) return
        const available = (res?.slots || []).filter((s) => !s.isFull)
        setSlots(available)
        if (available.length > 0) setSelectedStartTime(available[0].startTime)
      })
      .catch(() => {
        if (!active) return
        setSlots([])
      })
      .finally(() => { if (active) setLoadingSlots(false) })
    return () => { active = false }
  }, [branchId, methodCode, selectedDate, target])

  const selectedBranch = branches.find((b) => b.id === branchId)
  const selectedMethod = methodOptions.find((m) => m.code === methodCode)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBranch || !selectedMethod || !selectedDate) return

    const serviceText = target.type === "doctor"
      ? `bác sĩ ${target.doctor.fullName}`
      : `gói ${target.pkg.name}`
    const timeText = selectedStartTime ? ` lúc ${selectedStartTime}` : ""

    onSubmit(
      `Đặt lịch ${serviceText} tại cơ sở ${selectedBranch.name} hình thức ${selectedMethod.label} vào ngày ${selectedDate}${timeText}`,
      profileId || undefined,
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-xs font-bold text-slate-900">
              {target.type === "doctor" ? target.doctor.fullName : target.pkg.name}
            </p>
            {methodOptions.length === 1 && (
              <span className="inline-flex items-center rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                {methodOptions[0].label}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Đóng form đặt lịch nhanh"
          className="rounded-md p-1 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-3 p-3.5">
        {/* Hồ sơ & Cơ sở (2 cột gọn) */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <UserCheck className="h-3 w-3 text-slate-500" />
              Hồ sơ khám
            </label>
            {!isAuthenticated ? (
              <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[11px] text-slate-500">
                <Link href="/login" className="font-semibold text-slate-800 underline">
                  Đăng nhập
                </Link>
                <span className="ml-1 truncate">để chọn hồ sơ</span>
              </div>
            ) : loadingProfiles ? (
              <div className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[11px] text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin" />
                Đang tải...
              </div>
            ) : profiles.length === 0 ? (
              <Link
                href="/profile/records"
                className="flex h-9 items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100 transition"
              >
                + Tạo hồ sơ bệnh nhân
              </Link>
            ) : (
              <select
                value={profileId}
                onChange={(e) => setProfileId(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-slate-900"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} {p.relationshipToAccount === "SELF" ? "(Bản thân)" : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <MapPin className="h-3 w-3 text-slate-500" />
              Cơ sở khám
            </label>
            {branches.length === 0 ? (
              <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[11px] text-slate-500">
                Đang tải cơ sở...
              </div>
            ) : (
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                disabled={branches.length === 1}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-slate-900 disabled:bg-slate-50"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Hình thức khám (chỉ hiện nếu có > 1 lựa chọn) */}
        {methodOptions.length > 1 && (
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Hình thức khám
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              {methodOptions.map((m) => {
                const active = m.code === methodCode
                return (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => setMethodCode(m.code)}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                      active
                        ? "bg-white font-semibold text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Ngày khám */}
        <div>
          <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
            <Calendar className="h-3 w-3 text-slate-500" />
            Ngày khám
          </label>
          <input
            type="date"
            min={today}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-slate-900"
          />
        </div>

        {/* Khung giờ trống */}
        <div>
          <label className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-600">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-slate-500" />
              Khung giờ trống
            </span>
            {loadingSlots ? (
              <span className="inline-flex items-center gap-1 font-normal text-slate-400">
                <Loader2 className="h-3 w-3 animate-spin" />
                Đang tải...
              </span>
            ) : selectedDate ? (
              <span className="font-normal text-slate-400 tabular-nums">{selectedDate}</span>
            ) : null}
          </label>
          {!branchId ? (
            <div className="flex h-28 items-center justify-center rounded-lg bg-slate-50 px-3 text-center text-[11px] text-slate-500">
              Chọn cơ sở để xem khung giờ trống.
            </div>
          ) : !selectedDate ? (
            <div className="flex h-28 items-center justify-center rounded-lg bg-slate-50 px-3 text-center text-[11px] text-slate-500">
              Vui lòng chọn ngày khám để hiển thị khung giờ trống.
            </div>
          ) : loadingSlots && slots.length === 0 ? (
            <div className="flex h-28 items-center justify-center gap-1.5 rounded-lg bg-slate-50 text-[11px] text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Đang tải khung giờ trống...
            </div>
          ) : slots.length === 0 ? (
            <div className="flex h-28 items-center justify-center rounded-lg bg-slate-50 px-3 text-center text-[11px] text-slate-600">
              Ngày này đã hết lịch trống. Vui lòng chọn ngày khác.
            </div>
          ) : (
            <div className="relative h-28">
              <div
                className={`grid h-full grid-cols-4 content-start gap-1.5 overflow-y-auto pr-0.5 transition-opacity sm:grid-cols-5 ${
                  loadingSlots ? "pointer-events-none opacity-45" : ""
                }`}
              >
                {slots.map((slot) => {
                  const active = slot.startTime === selectedStartTime
                  return (
                    <button
                      key={slot.startTime}
                      type="button"
                      onClick={() => setSelectedStartTime(slot.startTime)}
                      className={`rounded-md border py-1.5 text-center text-xs font-medium tabular-nums transition cursor-pointer ${
                        active
                          ? "border-slate-900 bg-slate-900 font-semibold text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {slot.startTime}
                    </button>
                  )
                })}
              </div>
              {loadingSlots && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-xs">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Đang cập nhật...
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={disabled || !selectedBranch || !selectedDate || loadingSlots || slots.length === 0 || !selectedStartTime}
          className="h-9 w-full rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          Tạo phiếu khám nháp
        </button>
      </div>
    </form>
  )
}
