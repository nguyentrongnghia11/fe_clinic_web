"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { searchAnalytics } from '@/common/utils/searchAnalytics'
import { RotateCcw, Calendar, Lock } from "lucide-react"
import type { Doctor, SpecialtyService, TimeSlot as Slot } from "../../services/bookingService"
import { getDoctorName } from "../../utils/bookingHelpers"
import { calculateBranchDistances } from "../../utils/locationDistanceHelper"
import { useBookingModalStore } from "../../stores/bookingModal.store"

import CalendarPickerModal from "../modals/CalendarPickerModal"
import SpecialtySelectionModal from "../modals/SpecialtySelectionModal"
import BranchSelectionModal from "../modals/BranchSelectionModal"
import FollowupBanner from "../FollowupBanner"

import Step1SpecialtyBranchBlock from "./step1/Step1SpecialtyBranchBlock"
import Step1PackageDoctorBlock from "./step1/Step1PackageDoctorBlock"
import Step1DateSelector from "./step1/Step1DateSelector"
import Step1TimeSlots from "./step1/Step1TimeSlots"
import { useBehaviorTracker } from "@/common/hooks/useBehaviorTracker"

export interface Step1ExactImageLayoutProps {
  specialty: string
  selectedSpecialtyId: string
  specialtyList: Array<{ id: string | number; name: string }>
  chooseSpecialty: (id: string, name: string) => void
  selectedBranchId: string
  appointmentBranches: any[]
  chooseBranch: (branchId: string) => void
  branchName: (branchId: string) => string
  directory: any
  specialtyServices: SpecialtyService[]
  visibleSpecialtyServices: SpecialtyService[]
  specialtyService: SpecialtyService | null
  setSpecialtyService: (srv: SpecialtyService | null) => void
  monthIndex: number
  setMonthIndex: React.Dispatch<React.SetStateAction<number>>
  availableMonths: Array<{ label: string; year: number; month: number }>
  activeMonth?: { label: string; year: number; month: number }
  calendarGrid: Array<{ dateStr: string; dayNum: number } | null>
  dates: string[]
  date: string
  chooseDate: (dateStr: string) => void
  todayStr: string
  slots: Slot[]
  time: string
  selectTimeSlot: (timeStr: string) => void
  doctor: Doctor | null
  setDoctor: React.Dispatch<React.SetStateAction<Doctor | null>>
  availableDoctors: Array<{ doctor: Doctor; slotId: string }>
  selectedDoctorSlotId: string
  setSelectedDoctorSlotId: (slotId: string) => void

  // Smart UX & Follow-up Props
  isFollowupMode?: boolean
  followupDiagnosis?: string
  followupLastVisitDate?: string
  activeProfile?: any

  // Doctor flow props
  bookingFlow?: string
  choosesDoctor?: boolean
  doctors?: Doctor[]
  filteredDoctors?: Doctor[]
  chooseDoctor?: (doc: Doctor) => void
  loadingDoctors?: boolean

  // Health package props
  isHealthPackage?: boolean
  healthPackage?: any
  facilityPackages?: any[]
  onSelectHealthPackage?: (pkg: any) => void
}

export type Step1ServiceSelectionProps = Step1ExactImageLayoutProps

export default function Step1ServiceSelection({
  specialty,
  selectedSpecialtyId,
  specialtyList,
  chooseSpecialty,
  selectedBranchId,
  appointmentBranches,
  chooseBranch,
  branchName,
  directory,
  visibleSpecialtyServices,
  specialtyService,
  setSpecialtyService,
  dates,
  date,
  chooseDate,
  todayStr,
  slots,
  time,
  selectTimeSlot,
  doctor,
  setDoctor,
  selectedDoctorSlotId,
  setSelectedDoctorSlotId,
  isFollowupMode = false,
  followupDiagnosis,
  followupLastVisitDate,
  activeProfile,
  bookingFlow,
  choosesDoctor,
  doctors = [],
  filteredDoctors = [],
  chooseDoctor,
  loadingDoctors = false,
  isHealthPackage: isHealthPackageProp = false,
  healthPackage = null,
  facilityPackages = [],
  onSelectHealthPackage,
}: Step1ExactImageLayoutProps) {
  const { openFollowupModal } = useBookingModalStore()
  const { trackViewPackage, trackDropOff } = useBehaviorTracker()
  const [openSpecialtyModal, setOpenSpecialtyModal] = useState(false)
  const [openBranchModal, setOpenBranchModal] = useState(false)
  const [showCalendarModal, setShowCalendarModal] = useState(false)

  const lastTrackedPkgRef = useRef<string>('')
  useEffect(() => {
    const id = healthPackage?.id || specialtyService?.id
    if (id) void searchAnalytics.ensureView(String(id), selectedBranchId || undefined).catch(() => {})
  }, [healthPackage?.id, specialtyService?.id, selectedBranchId])

  // Ghi nhận telemetry hành vi khi người dùng chọn gói khám
  useEffect(() => {
    const pkgId = healthPackage?.id || specialtyService?.id
    if (!pkgId) return

    const pkgKey = String(pkgId)
    if (lastTrackedPkgRef.current === pkgKey) return
    lastTrackedPkgRef.current = pkgKey

    const specId = (healthPackage as any)?.specialtyId || (healthPackage as any)?.specialty?.id || specialtyService?.specialtyId

    trackViewPackage(String(pkgId), specId ? Number(specId) : undefined)
    trackDropOff(String(pkgId), specId ? Number(specId) : undefined)
  }, [healthPackage, specialtyService, trackViewPackage, trackDropOff])

  // 1. Tính toán các ngày có lịch khám khả dụng
  const displayDates = useMemo(() => {
    if (!dates || dates.length === 0) return []

    const days = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"]
    const now = new Date()
    const fallbackToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
    const today = todayStr || fallbackToday

    const uniqueAvailableDates = Array.from(
      new Set(dates.map((dt) => dt.slice(0, 10)))
    )
      .filter((dateStr) => dateStr >= today)
      .sort()

    const visibleDates = uniqueAvailableDates.slice(0, 6)

    return visibleDates.map((dateStr) => {
      const [yyyy, mm, dd] = dateStr.split("-").map(Number)
      const d = new Date(yyyy, mm - 1, dd)
      const isToday = dateStr === today
      const dayLabel = isToday ? "Hôm nay" : days[d.getDay()]
      const dateLabel = `${String(dd).padStart(2, "0")}/${String(mm).padStart(2, "0")}`

      return {
        dateStr,
        dayLabel,
        dateLabel,
        isToday,
        hasSchedule: true,
      }
    })
  }, [dates, todayStr])

  // Tự động chọn ngày khả dụng đầu tiên nếu chưa chọn ngày hợp lệ
  useEffect(() => {
    if (displayDates.length > 0) {
      const isCurrentDateValid = date && dates.some((dt) => dt.slice(0, 10) === date)
      if (!isCurrentDateValid) {
        chooseDate(displayDates[0].dateStr)
      }
    }
  }, [displayDates, date, dates, chooseDate])

  const isOtherDateSelected = Boolean(
    date && !displayDates.some((d) => d.dateStr === date)
  )

  // 2. Khử trùng lặp và tổng hợp các khung giờ
  const uniqueSlots = useMemo(() => {
    if (!slots || slots.length === 0) return []
    const map = new Map<string, (typeof slots)[number]>()
    for (const s of slots) {
      const key = `${s.startTime}-${s.endTime}`
      if (!map.has(key)) {
        map.set(key, { ...s })
      } else {
        const existing = map.get(key)!
        existing.capacity = (existing.capacity || 0) + (s.capacity || 0)
        existing.occupiedCount = (existing.occupiedCount || 0) + (s.occupiedCount || 0)
        existing.remainingCapacity = (existing.remainingCapacity || 0) + (s.remainingCapacity || 0)
        if ((existing.remainingCapacity || 0) <= 0 && (s.remainingCapacity || 0) > 0) {
          existing.id = s.id
          existing.doctorSlotId = s.doctorSlotId || s.id
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [slots])

  const morningSlots = uniqueSlots.filter((s) => Number(s.startTime.slice(0, 2)) < 12)
  const afternoonSlots = uniqueSlots.filter((s) => Number(s.startTime.slice(0, 2)) >= 12)

  // 3. Tính khoảng cách địa lý
  const branchDistanceAnalysis = useMemo(() => {
    return calculateBranchDistances(activeProfile, appointmentBranches, null)
  }, [activeProfile, appointmentBranches])

  // 4. Các giai đoạn hoàn thành (Progressive disclosure)
  const isDoctorFlow = bookingFlow === "doctor" || Boolean(choosesDoctor)
  const isHealthPackage = bookingFlow === "health-package" || Boolean(isHealthPackageProp)

  const isStage1Complete = isHealthPackage
    ? Boolean(selectedBranchId)
    : isDoctorFlow
      ? true
      : Boolean(selectedSpecialtyId && selectedBranchId)

  const isStage2Complete = isHealthPackage
    ? isStage1Complete && Boolean(healthPackage)
    : isDoctorFlow
      ? Boolean(doctor)
      : isStage1Complete && Boolean(specialtyService)

  const isStage3Complete = isStage2Complete && Boolean(date)
  const isStage4Complete = isStage3Complete && Boolean(time)

  // Danh sách bác sĩ hiển thị ở Khối 2 (khi là flow khám bác sĩ hoặc tư vấn online)
  const doctorsForSelection = useMemo(() => {
    if (!isDoctorFlow) return []
    let list = filteredDoctors && filteredDoctors.length > 0 ? filteredDoctors : doctors
    if (selectedSpecialtyId) {
      const bySpec = list.filter((d) => String(d.specialtyID) === String(selectedSpecialtyId))
      if (bySpec.length > 0) list = bySpec
    }
    if (selectedBranchId && bookingFlow !== "online-consultation") {
      const byBranch = list.filter((d) => String(d.branchId) === String(selectedBranchId))
      if (byBranch.length > 0) list = byBranch
    }
    return list
  }, [isDoctorFlow, doctors, filteredDoctors, selectedSpecialtyId, selectedBranchId, bookingFlow])

  // Danh sách bác sĩ trực ca theo slot giờ đã chọn
  const currentSlotDoctors = useMemo(() => {
    if (!time || !slots || slots.length === 0) return []
    const matched = slots.find((s) => s.startTime === time)
    if (matched?.availableDoctors && matched.availableDoctors.length > 0) {
      return matched.availableDoctors
    }
    if (matched?.doctor && matched.doctor.id) {
      return [
        {
          id: matched.doctor.id,
          slotId: matched.doctorSlotId || matched.id,
          displayName: matched.doctor.displayName || (matched.doctor as any).fullName,
          fullName: (matched.doctor as any).fullName || matched.doctor.displayName,
          academicRank: (matched.doctor as any).academicRank,
          avatarUrl: matched.doctor.avatarUrl,
          experienceYears: matched.doctor.experienceYears,
          consultationFee: bookingFlow === "online-consultation"
            ? Number((matched.doctor as any).onlineConsultationFee || matched.doctor.consultationFee || 200000)
            : matched.doctor.consultationFee,
        },
      ]
    }
    if (doctor && doctor.id && doctor.displayName !== "Tiếp nhận chuyên khoa") {
      return [
        {
          id: doctor.id,
          slotId: selectedDoctorSlotId || "",
          displayName: doctor.displayName,
          fullName: (doctor as any).fullName || doctor.displayName,
          academicRank: (doctor as any).academicRank,
          avatarUrl: doctor.avatarUrl,
          experienceYears: doctor.experienceYears,
          consultationFee: bookingFlow === "online-consultation"
            ? Number((doctor as any).onlineConsultationFee || doctor.consultationFee || 200000)
            : doctor.consultationFee,
        },
      ]
    }
    return []
  }, [time, slots, doctor, selectedDoctorSlotId, bookingFlow])

  return (
    <div className="space-y-4">
      {/* 1. BANNER TÁI KHÁM */}
      {isFollowupMode && doctor && (
        <FollowupBanner
          doctor={doctor}
          branchName={branchName(selectedBranchId)}
          diagnosis={followupDiagnosis}
          lastVisitDate={followupLastVisitDate}
        />
      )}

      {isFollowupMode && !doctor && (
        <div className="p-5 sm:p-6 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 text-center">
          <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 mx-auto flex items-center justify-center mb-2.5 border border-slate-200">
            <RotateCcw className="w-4 h-4 text-slate-600" />
          </div>
          <h4 className="text-sm sm:text-base font-bold text-slate-900">
            Chọn ca khám đã hoàn thành để đặt lịch tái khám
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
            Hệ thống cần biết bạn muốn tái khám cho ca khám hoặc chuyên khoa nào đã khám xong tại VitaCare để bác sĩ chuẩn bị phác đồ.
          </p>
          <button
            type="button"
            onClick={() => openFollowupModal()}
            className="mt-3.5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Mở danh sách ca khám đã xong</span>
          </button>
        </div>
      )}

      {/* 2. KHỐI 1: CHUYÊN KHOA & CƠ SỞ Y TẾ */}
      <Step1SpecialtyBranchBlock
        isHealthPackage={isHealthPackage}
        bookingFlow={bookingFlow}
        specialty={specialty}
        selectedSpecialtyId={selectedSpecialtyId}
        onOpenSpecialtyModal={() => setOpenSpecialtyModal(true)}
        selectedBranchId={selectedBranchId}
        branchName={branchName}
        appointmentBranches={appointmentBranches}
        directory={directory}
        distancesMap={branchDistanceAnalysis.distancesMap}
        nearestBranchId={branchDistanceAnalysis.nearestBranchId}
        onOpenBranchModal={() => setOpenBranchModal(true)}
      />

      {/* 3. KHỐI 2: CHỌN GÓI KHÁM / BÁC SĨ / DỊCH VỤ CHUYÊN KHOA */}
      <Step1PackageDoctorBlock
        isStage1Complete={isStage1Complete}
        isHealthPackage={isHealthPackage}
        isDoctorFlow={isDoctorFlow}
        bookingFlow={bookingFlow}
        facilityPackages={facilityPackages}
        healthPackage={healthPackage}
        onSelectHealthPackage={onSelectHealthPackage}
        selectedBranchId={selectedBranchId}
        doctorsForSelection={doctorsForSelection}
        doctor={doctor}
        setDoctor={setDoctor}
        chooseDoctor={chooseDoctor}
        loadingDoctors={loadingDoctors}
        visibleSpecialtyServices={visibleSpecialtyServices}
        specialtyService={specialtyService}
        setSpecialtyService={setSpecialtyService}
        chooseDate={chooseDate}
      />

      {/* 4. KHỐI 3 & 4: THỜI GIAN TIẾP ĐÓN & KHUNG GIỜ KHÁM */}
      <div className="space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold border transition-colors ${isStage2Complete
                  ? "bg-slate-100 text-slate-700 border-slate-200"
                  : "bg-slate-50 text-slate-400 border-slate-200"
                }`}
            >
              3
            </span>
            <h3
              className={`text-xs font-bold uppercase tracking-wider transition-colors ${isStage2Complete ? "text-slate-700" : "text-slate-400"
                }`}
            >
              {isHealthPackage
                ? "Thời gian tiếp đón tại cơ sở"
                : bookingFlow === "online-consultation"
                  ? "Thời gian tư vấn trực tuyến"
                  : isDoctorFlow
                    ? "Thời gian tiếp đón"
                    : "Thời gian tiếp đón & Bác sĩ phụ trách"}
            </h3>
          </div>
          {!isStage2Complete && (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium self-start sm:self-auto">
              <Lock className="w-2.5 h-2.5 text-slate-400" />
              {isHealthPackage
                ? "Chờ chọn gói khám sức khỏe"
                : bookingFlow === "online-consultation"
                  ? "Chờ chọn bác sĩ tư vấn"
                  : isDoctorFlow
                    ? "Chờ chọn bác sĩ phụ trách"
                    : "Chờ chọn gói dịch vụ khám"}
            </span>
          )}
        </div>

        {!isStage2Complete ? (
          <div className="p-3.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>
              Vui lòng chọn <strong>{isHealthPackage ? "Gói khám sức khỏe" : bookingFlow === "online-consultation" ? "Bác sĩ tư vấn" : isDoctorFlow ? "Bác sĩ phụ trách" : "Gói dịch vụ khám"}</strong> ở bước 2 để xem ngày và giờ tiếp đón còn trống.
            </span>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200/90 bg-white p-3 sm:p-3.5 shadow-2xs space-y-3 animate-in fade-in duration-200">
            {/* DẢI CHỌN NGÀY */}
            <Step1DateSelector
              displayDates={displayDates}
              date={date}
              chooseDate={chooseDate}
              isOtherDateSelected={isOtherDateSelected}
              onOpenCalendarModal={() => setShowCalendarModal(true)}
            />

            {/* LƯỚI CHỌN GIỜ & BÁC SĨ TRỰC */}
            <Step1TimeSlots
              isStage3Complete={isStage3Complete}
              isStage4Complete={isStage4Complete}
              isHealthPackage={isHealthPackage}
              isDoctorFlow={isDoctorFlow}
              slots={slots}
              morningSlots={morningSlots}
              afternoonSlots={afternoonSlots}
              time={time}
              selectTimeSlot={selectTimeSlot}
              currentSlotDoctors={currentSlotDoctors}
              doctor={doctor}
              setDoctor={setDoctor}
              setSelectedDoctorSlotId={setSelectedDoctorSlotId}
              selectedBranchId={selectedBranchId}
              selectedSpecialtyId={selectedSpecialtyId}
              specialty={specialty}
            />
          </div>
        )}
      </div>

      {/* 5. MODAL CHỌN CHUYÊN KHOA */}
      <SpecialtySelectionModal
        isOpen={openSpecialtyModal}
        onClose={() => setOpenSpecialtyModal(false)}
        specialtyList={specialtyList}
        selectedSpecialtyId={selectedSpecialtyId}
        chooseSpecialty={chooseSpecialty}
        activeProfile={activeProfile}
      />

      {/* 6. MODAL CHỌN CƠ SỞ Y TẾ */}
      <BranchSelectionModal
        isOpen={openBranchModal}
        onClose={() => setOpenBranchModal(false)}
        appointmentBranches={appointmentBranches}
        selectedBranchId={selectedBranchId}
        chooseBranch={chooseBranch}
        activeProfile={activeProfile}
      />

      {/* 7. MODAL LỊCH THÁNG */}
      <CalendarPickerModal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        doctorName={doctor ? getDoctorName(doctor) : undefined}
        selectedDate={date}
        availableDates={dates}
        onSelectDate={(newDate) => {
          chooseDate(newDate)
          setShowCalendarModal(false)
        }}
      />
    </div>
  )
}

export { Step1ServiceSelection as Step1ExactImageLayout }
