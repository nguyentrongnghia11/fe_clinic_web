"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Calendar, Clock, Loader2, MapPin, Ticket, UserCheck, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import {
  getAvailableVouchers,
  getBookingInit,
  getBookingSlots,
  getPatientProfiles,
  validateVoucher,
} from "../../booking/services/bookingService"
import type { BookingPreferences, CalculatedSlot, PatientProfile, VoucherItem } from "../../booking/models/booking.model"
import type { AiAgentBookingProposal, DoctorCardRecommendation, PackageCardRecommendation } from "../models/aiAssistant.model"

export type InChatBookingTarget =
  | { type: "package"; pkg: PackageCardRecommendation; preferences?: BookingPreferences }
  | { type: "doctor"; doctor: DoctorCardRecommendation; preferences?: BookingPreferences }

export interface AiInChatBookingFormProps {
  target: InChatBookingTarget
  profiles?: PatientProfile[]
  loadingProfiles?: boolean
  vouchers?: VoucherItem[]
  disabled?: boolean
  onCancel: () => void
  onSubmit: (queryMessage: string, selectedProfileId?: string) => void
  onDirectConfirm?: (payload: {
    proposal: AiAgentBookingProposal
    profileId: string
    voucherCode?: string
    discountAmount?: number
  }) => void
}

const PACKAGE_METHODS = [
  { code: "SPECIALTY_EXAM", label: "Khám chuyên khoa trong giờ" },
  { code: "AFTER_HOURS", label: "Khám ngoài giờ" },
]

const DOCTOR_METHODS = [
  { code: "CONSULTATION", label: "Khám trực tiếp với bác sĩ" },
  { code: "ONLINE_CONSULTATION", label: "Tư vấn trực tuyến" },
]

const money = (value: number) => value.toLocaleString("vi-VN", { style: "currency", currency: "VND" })

const formatTodayOffset = (offsetDays: number): string => {
  const date = new Date(Date.now() + offsetDays * 86_400_000)
  return date.toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" })
}

export default function AiInChatBookingForm({
  target,
  profiles: profilesProp,
  loadingProfiles: loadingProfilesProp,
  vouchers: vouchersProp,
  disabled = false,
  onCancel,
  onSubmit,
  onDirectConfirm,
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
  const [slotsError, setSlotsError] = useState<string | null>(null)
  const [selectedStartTime, setSelectedStartTime] = useState("")

  const [localProfiles, setLocalProfiles] = useState<PatientProfile[]>([])
  const [localLoadingProfiles, setLocalLoadingProfiles] = useState(false)
  const [profileId, setProfileId] = useState("")
  const profiles = profilesProp ?? localProfiles
  const loadingProfiles = loadingProfilesProp ?? localLoadingProfiles

  const [localVouchers, setLocalVouchers] = useState<VoucherItem[]>([])
  const vouchers = vouchersProp ?? localVouchers
  const [selectedVoucherCode, setSelectedVoucherCode] = useState("")
  const [discountAmount, setDiscountAmount] = useState(0)
  const [validatingVoucher, setValidatingVoucher] = useState(false)
  const [voucherError, setVoucherError] = useState<string | null>(null)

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
    if (vouchersProp !== undefined || !isAuthenticated) return
    let active = true
    void getAvailableVouchers()
      .then((list) => {
        if (active && Array.isArray(list)) setLocalVouchers(list)
      })
      .catch(() => {})
    return () => { active = false }
  }, [isAuthenticated, vouchersProp])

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
      setSlotsError(null)
      setSelectedStartTime("")
      return
    }
    if (selectedDate < today) {
      setSlots([])
      setLoadingSlots(false)
      setSelectedStartTime("")
      const formatted = selectedDate.split("-").reverse().join("/")
      setSlotsError(`Ngày khám (${formatted}) đã qua. Vui lòng chọn ngày từ hôm nay trở đi.`)
      return
    }
    let active = true
    setLoadingSlots(true)
    setSlotsError(null)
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
        if (available.length > 0) {
          const prefTime = target.preferences?.startTime
          const prefPeriod = target.preferences?.period
          const matched =
            (prefTime && available.find((s) => s.startTime === prefTime)) ||
            (prefPeriod && available.find((s) => s.period === prefPeriod)) ||
            available[0]
          setSelectedStartTime(matched.startTime)
        }
      })
      .catch((err: any) => {
        if (!active) return
        setSlots([])
        const msg = err?.response?.data?.message || err?.message
        setSlotsError(typeof msg === "string" && msg.trim() ? msg : null)
      })
      .finally(() => { if (active) setLoadingSlots(false) })
    return () => { active = false }
  }, [branchId, methodCode, selectedDate, target, today])

  const selectedBranch = branches.find((b) => b.id === branchId)
  const selectedMethod = methodOptions.find((m) => m.code === methodCode)
  const selectedSlot = useMemo(
    () => slots.find((s) => s.startTime === selectedStartTime),
    [slots, selectedStartTime],
  )
  const targetFee = useMemo(() => {
    if (target.type === "package") return Number(target.pkg.price ?? 0)
    const slotDoctor =
      selectedSlot?.doctors.find((d) => String(d.doctorId) === String(target.doctor.id)) ||
      selectedSlot?.doctors[0]
    if (methodCode === "ONLINE_CONSULTATION") {
      return Number(slotDoctor?.onlineConsultationFee ?? target.doctor.consultationFee ?? 0)
    }
    return Number(slotDoctor?.consultationFee ?? target.doctor.consultationFee ?? 0)
  }, [target, selectedSlot, methodCode])

  const handleVoucherChange = async (code: string) => {
    setSelectedVoucherCode(code)
    setVoucherError(null)
    if (!code) {
      setDiscountAmount(0)
      return
    }
    setValidatingVoucher(true)
    try {
      const res = await validateVoucher(code, targetFee)
      if (!res?.valid) {
        setDiscountAmount(0)
        setVoucherError(res?.message || "Mã giảm giá chưa đủ điều kiện áp dụng.")
        return
      }
      setDiscountAmount(Number(res.discountAmount || 0))
    } catch (err: any) {
      setDiscountAmount(0)
      const msg = err?.response?.data?.message || err?.message || "Không thể kiểm tra mã giảm giá."
      setVoucherError(Array.isArray(msg) ? msg.join(". ") : String(msg))
    } finally {
      setValidatingVoucher(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBranch || !selectedMethod || !selectedDate) return

    if (onDirectConfirm && selectedSlot && profileId) {
      const slotDoctor =
        target.type === "doctor"
          ? selectedSlot.doctors.find((d) => String(d.doctorId) === String(target.doctor.id)) || selectedSlot.doctors[0]
          : selectedSlot.doctors[0]
      const slotId =
        target.type === "doctor"
          ? slotDoctor?.slotId || selectedSlot.representativeSlotId || selectedSlot.receptionSlotId || ""
          : selectedSlot.representativeSlotId || slotDoctor?.slotId || selectedSlot.receptionSlotId || ""

      if (slotId) {
        const proposal: AiAgentBookingProposal = {
          id: `direct-${Date.now()}`,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          bookingMethodCode: selectedMethod.code,
          slotId: String(slotId),
          ...(target.type === "package"
            ? {
                servicePackageId: String(target.pkg.id),
                packageName: target.pkg.name,
                ...(target.pkg.specialtyId ? { specialtyId: String(target.pkg.specialtyId) } : {}),
                doctorId: slotDoctor ? String(slotDoctor.doctorId) : "",
                doctorName: slotDoctor?.doctorName || "Bác sĩ trực chuyên khoa",
                specialtyName: target.pkg.name,
              }
            : {
                doctorId: String(target.doctor.id),
                doctorName: target.doctor.fullName,
                specialtyName: target.doctor.specialtyName,
              }),
          branchId: selectedBranch.id,
          branchName: selectedBranch.name,
          date: selectedDate,
          startTime: selectedSlot.startTime,
          endTime: selectedSlot.endTime,
          fee: targetFee,
        }
        onDirectConfirm({
          proposal,
          profileId,
          voucherCode: selectedVoucherCode && !voucherError ? selectedVoucherCode : undefined,
          discountAmount: selectedVoucherCode && !voucherError ? discountAmount : 0,
        })
        return
      }
    }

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
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 bg-[#28a745]/[0.06] px-3.5 py-2.5">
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
                    onClick={() => {
                      setMethodCode(m.code)
                      if (selectedVoucherCode) {
                        setSelectedVoucherCode("")
                        setDiscountAmount(0)
                        setVoucherError(null)
                      }
                    }}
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
          ) : slotsError ? (
            <div className="flex h-28 items-center justify-center rounded-lg border border-amber-200 bg-amber-50/70 px-3 text-center text-[11px] font-medium text-amber-800">
              {slotsError}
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

        {/* Mã giảm giá (Voucher) */}
        {isAuthenticated && vouchers.length > 0 && (
          <div className="space-y-1.5">
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Ticket className="h-3 w-3 text-slate-500" />
              Mã giảm giá (Voucher)
            </label>
            <select
              value={selectedVoucherCode}
              onChange={(e) => void handleVoucherChange(e.target.value)}
              disabled={disabled || validatingVoucher}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-slate-900 disabled:bg-slate-50"
            >
              <option value="">Không áp dụng mã giảm giá</option>
              {vouchers.map((v) => {
                const label = v.discountType === "PERCENTAGE"
                  ? `Giảm ${v.discountValue}%${v.maxDiscount ? ` (tối đa ${money(v.maxDiscount)})` : ""}`
                  : `Giảm ${money(v.discountValue)}`
                return (
                  <option key={v.id} value={v.code}>
                    {v.code} — {v.name} ({label})
                  </option>
                )
              })}
            </select>
            {validatingVoucher && (
              <p className="flex items-center gap-1 text-[11px] text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin" />
                Đang kiểm tra điều kiện voucher...
              </p>
            )}
            {voucherError && (
              <p className="text-[11px] font-medium text-rose-600">{voucherError}</p>
            )}
            {selectedVoucherCode && !voucherError && discountAmount > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px]">
                <span className="text-slate-600">Giảm {money(discountAmount)}</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  Tạm tính: {money(Math.max(0, targetFee - discountAmount))}
                </span>
              </div>
            )}
          </div>
        )}

        {onDirectConfirm && !isAuthenticated ? (
          <Link
            href="/login"
            className="flex h-9 w-full items-center justify-center rounded-lg bg-[var(--color-brand-dark)] px-4 text-xs font-semibold text-white transition hover:brightness-90"
          >
            Đăng nhập để đặt lịch
          </Link>
        ) : (
          <button
            type="submit"
            disabled={
              disabled ||
              !selectedBranch ||
              !selectedDate ||
              loadingSlots ||
              slots.length === 0 ||
              !selectedStartTime ||
              (!!onDirectConfirm && (!profileId || validatingVoucher || !!voucherError))
            }
            className="h-9 w-full rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Tiếp tục đặt lịch
          </button>
        )}
      </div>
    </form>
  )
}
