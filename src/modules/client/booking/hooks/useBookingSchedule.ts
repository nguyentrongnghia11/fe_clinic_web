"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { findAvailableBookingSlot } from "../utils/bookingHelpers"
import type { Doctor, SpecialtyService, TimeSlot as Slot, CalculatedSlot } from "../models/booking.model"
import { getBookingSlotsAction } from "../actions/booking.actions"
import type { HealthPackage } from "@/modules/client/directory/models/directory.model"

export interface UseBookingScheduleOptions {
  bookingMethodCode?: string
  isHealthPackage: boolean
  isDoctorShiftBooking: boolean
  choosesDoctor: boolean
  doctor: Doctor | null
  setDoctor?: (doc: Doctor | null) => void
  specialtyService: SpecialtyService | null
  healthPackage: HealthPackage | null
  selectedBranchId: string
  healthPackageBranchId: string
  selectedSpecialtyId: string
  setError: (msg: string) => void
  handleActionError: (msg: string) => void
}

const EMPTY_DOCTOR_DETAILS = {
  branchId: "", firstName: "", lastName: "", email: "", bio: "", specialtyID: "", specialtyName: "",
}

/** Map CalculatedSlot (từ BFF) sang TimeSlot shape dùng trong UI */
function mapCalculatedSlots(calculatedSlots: CalculatedSlot[]): Slot[] {
  return calculatedSlots.map((slot) => {
    const doctors = slot.doctors.filter((doctor) => doctor.remainingSlots > 0)
    const firstDoctor = doctors[0]
    return {
      id: firstDoctor?.slotId || slot.representativeSlotId,
      startTime: slot.startTime,
      endTime: slot.endTime,
      receptionSlotId: slot.receptionSlotId,
      period: slot.period,
      isAvailable: !slot.isFull && (!!slot.receptionSlotId || doctors.length > 0),
      capacity: slot.totalCapacity,
      occupiedCount: slot.occupiedCount,
      remainingCapacity: slot.remainingSlots,
      doctorSlotId: firstDoctor?.slotId,
      doctor: firstDoctor ? {
        ...EMPTY_DOCTOR_DETAILS,
        id: firstDoctor.doctorId,
        displayName: firstDoctor.doctorName,
        fullName: firstDoctor.doctorName,
        academicRank: firstDoctor.academicRank,
        avatarUrl: firstDoctor.avatarUrl || "",
        experienceYears: firstDoctor.experienceYears ?? null,
        consultationFee: firstDoctor.consultationFee,
        onlineConsultationFee: firstDoctor.onlineConsultationFee,
      } : undefined,
      availableDoctors: doctors.map((doctor) => ({
        id: doctor.doctorId,
        slotId: doctor.slotId,
        displayName: doctor.doctorName,
        fullName: doctor.doctorName,
        academicRank: doctor.academicRank,
        avatarUrl: doctor.avatarUrl || "",
        experienceYears: doctor.experienceYears,
        consultationFee: doctor.consultationFee,
        onlineConsultationFee: doctor.onlineConsultationFee,
        roomName: doctor.roomName,
        remainingSlots: doctor.remainingSlots,
      })),
    }
  })
}

export function useBookingSchedule({
  bookingMethodCode,
  isHealthPackage,
  isDoctorShiftBooking,
  choosesDoctor,
  doctor,
  setDoctor,
  specialtyService,
  healthPackage,
  selectedBranchId,
  healthPackageBranchId,
  selectedSpecialtyId,
  setError,
  handleActionError,
}: UseBookingScheduleOptions) {
  const searchParams = useSearchParams()
  const requestedDate = searchParams.get("date") || ""
  const requestedTime = searchParams.get("time") || ""
  const requestedDoctorId = searchParams.get("doctor") || searchParams.get("doctorId") || undefined
  const requestedSlotId = searchParams.get("slotId") || undefined
  const prefillApplied = useRef(false)
  useEffect(() => { prefillApplied.current = false }, [requestedDate, requestedTime, requestedSlotId])
  const [dates, setDates] = useState<string[]>([])
  const [date, setDate] = useState("")
  const [slots, setSlots] = useState<Slot[]>([])
  const [time, setTime] = useState("")
  const [monthIndex, setMonthIndex] = useState(0)
  const [availableDoctors, setAvailableDoctors] = useState<Array<{ doctor: Doctor; slotId: string }>>([])
  const [selectedDoctorSlotId, setSelectedDoctorSlotId] = useState("")
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [slotError, setSlotError] = useState("")

  // Ref để track ngày đã được tự động load slots từ Effect 1
  // → tránh Effect 2 gọi API lần 2 cho cùng ngày đó
  const autoLoadedDateRef = useRef("")

  const activeBranchId = selectedBranchId || healthPackageBranchId ||
    ((choosesDoctor || isDoctorShiftBooking) ? doctor?.branchId : undefined)
  const activeSpecialtyId = selectedSpecialtyId || undefined
  const activeDoctorId = (choosesDoctor || isDoctorShiftBooking) ? doctor?.id : undefined
  const activePackageId = isHealthPackage ? healthPackage?.id : specialtyService?.id || undefined

  // ─────────────────────────────────────────────────────────────
  // Effect 1: Params thay đổi → tải availableDates + slots ngày đầu tiên
  // Backend luôn trả `slots` của ngày đầu tiên khi không truyền `date`
  // → Dùng luôn, KHÔNG gọi thêm lần 2
  // ─────────────────────────────────────────────────────────────
  useEffect(() => {
    let isCancelled = false
    setLoadingSlots(true)
    setSlotError("")
    autoLoadedDateRef.current = ""
    setDates([])
    setDate("")
    setTime("")
    setSlots([])
    setSelectedDoctorSlotId("")
    setAvailableDoctors([])

    if (!bookingMethodCode || (!activeBranchId && bookingMethodCode !== "ONLINE_CONSULTATION")
      || (isDoctorShiftBooking ? !activeDoctorId : !activePackageId)) {
      setLoadingSlots(false)
      return
    }

    void getBookingSlotsAction({
      bookingMethodCode,
      branchId: activeBranchId,
      specialtyId: activeSpecialtyId,
      doctorId: activeDoctorId,
      servicePackageId: activePackageId,
      date: !prefillApplied.current && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : undefined,
    }).then((res) => {
      if (isCancelled) return
      setLoadingSlots(false)

      if (!res.success) {
        setSlotError("Không tải được lịch khám. Vui lòng thử lại.")
        setDates([])
        setDate("")
        setTime("")
        setSlots([])
        return
      }

      if (res.data.availableDates?.length) {
        const available = res.data.availableDates
        setDates(available)
        const prefillDate = !prefillApplied.current && requestedDate
        if (prefillDate && !available.includes(prefillDate)) {
          prefillApplied.current = true
          setError("Ngày khám đề xuất không còn khả dụng. Vui lòng chọn lại ngày và giờ khám.")
          return
        }
        const firstDate = res.data.date || available[0]
        setDate(firstDate)

        if (res.data.slots?.length) {
          autoLoadedDateRef.current = firstDate
          setSlots(mapCalculatedSlots(res.data.slots))
        } else {
          setSlots([])
        }
        setTime("")
      } else {
        setDates([])
        setDate("")
        setTime("")
        setSlots([])
      }
    }).catch(() => {
      if (isCancelled) return
      setLoadingSlots(false)
      setSlotError("Không tải được lịch khám. Vui lòng thử lại.")
    })

    return () => {
      isCancelled = true
    }
  }, [bookingMethodCode, activeBranchId, activeSpecialtyId, activeDoctorId, activePackageId, requestedDate, requestedTime, requestedSlotId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─────────────────────────────────────────────────────────────
  // Effect 2: User chủ động chọn ngày khác → tải slots mới
  // Bỏ qua nếu ngày này đã được Effect 1 load sẵn
  // ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!bookingMethodCode || !date || date === autoLoadedDateRef.current) return

    let isCancelled = false
    setLoadingSlots(true)
    setSlotError("")

    void getBookingSlotsAction({
      bookingMethodCode,
      branchId: activeBranchId,
      specialtyId: activeSpecialtyId,
      doctorId: activeDoctorId,
      servicePackageId: activePackageId,
      date,
    }).then((res) => {
      if (isCancelled) return
      setLoadingSlots(false)

      if (!res.success) {
        handleActionError(res.error)
        setSlotError("Không tải được khung giờ cho ngày này.")
        setSlots([])
        return
      }

      if (res.data.slots?.length) {
        setSlots(mapCalculatedSlots(res.data.slots))
      } else {
        setSlots([])
      }
    }).catch(() => {
      if (isCancelled) return
      setLoadingSlots(false)
      setSlotError("Không tải được khung giờ. Vui lòng thử lại.")
    })

    return () => {
      isCancelled = true
    }
  }, [date]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─────────────────────────────────────────────────────────────
  // Calendar grid calculations
  // ─────────────────────────────────────────────────────────────
  const availableMonths = useMemo(() => {
    const months: Array<{ label: string; year: number; month: number }> = []
    const now = new Date()
    for (let i = 0; i < 3; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
      months.push({
        label: `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`,
        year: d.getFullYear(),
        month: d.getMonth(),
      })
    }
    return months
  }, [])

  const activeMonth = availableMonths[monthIndex] ?? availableMonths[0]

  const calendarGrid = useMemo(() => {
    if (!activeMonth) return []
    const firstDay = new Date(activeMonth.year, activeMonth.month, 1).getDay()
    const daysInMonth = new Date(activeMonth.year, activeMonth.month + 1, 0).getDate()
    const pad = firstDay === 0 ? 6 : firstDay - 1
    const cells: Array<{ dateStr: string; dayNum: number } | null> = Array(pad).fill(null)
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(activeMonth.month + 1).padStart(2, "0")
      const dd = String(d).padStart(2, "0")
      cells.push({ dateStr: `${activeMonth.year}-${mm}-${dd}`, dayNum: d })
    }
    return cells
  }, [activeMonth])

  const chooseDate = (newDate: string) => {
    prefillApplied.current = true
    setDate(newDate)
    setTime("")
    setSelectedDoctorSlotId("")
    setAvailableDoctors([])
    setError("")
    setSlotError("")
  }

  const selectTimeSlot = (timeStr: string, preferredDoctorId?: string) => {
    prefillApplied.current = true
    setError("")
    const matchedSlot = slots.find((slot) => slot.startTime === timeStr)
    if (isHealthPackage) {
      if (!matchedSlot?.isAvailable) {
        setTime("")
        setSelectedDoctorSlotId("")
        setAvailableDoctors([])
        return
      }
      setTime(timeStr)
      setSelectedDoctorSlotId("")
      setAvailableDoctors([])
      return
    }
    const docs = matchedSlot?.availableDoctors?.filter((item) => (item.remainingSlots ?? 0) > 0) || []
    const currentDoctor = docs.find((item) => item.id === (preferredDoctorId || doctor?.id))
    const assignedDoctor = (choosesDoctor || isDoctorShiftBooking) ? currentDoctor : currentDoctor || docs[0]

    if (!matchedSlot?.isAvailable || !assignedDoctor) {
      setTime("")
      setSelectedDoctorSlotId("")
      setAvailableDoctors([])
      return
    }

    setTime(timeStr)
    setSelectedDoctorSlotId(assignedDoctor.slotId)
    const available = docs.map((item) => ({
      doctor: {
        ...EMPTY_DOCTOR_DETAILS,
        ...item,
        avatarUrl: item.avatarUrl || "",
        experienceYears: item.experienceYears ?? null,
        branchId: activeBranchId || "",
        specialtyID: selectedSpecialtyId,
        specialtyName: doctor?.specialtyName || "",
      },
      slotId: item.slotId,
    }))
    setAvailableDoctors(available)

    if (setDoctor && !choosesDoctor && !isDoctorShiftBooking) {
      const selected = available.find((item) => item.slotId === assignedDoctor.slotId)
      if (selected) setDoctor(selected.doctor)
    }
  }

  useEffect(() => {
    if (prefillApplied.current || loadingSlots || !date || date !== requestedDate || !requestedTime) return
    if (isHealthPackage) {
      prefillApplied.current = true
      const selection = slots.find((slot) => slot.startTime === requestedTime && slot.isAvailable)
      if (!selection) {
        setError("Khung giờ được đề xuất không còn khả dụng. Vui lòng chọn lại giờ tiếp nhận.")
        return
      }
      selectTimeSlot(selection.startTime)
      return
    }
    const selection = findAvailableBookingSlot(slots, requestedTime, requestedDoctorId, requestedSlotId)
    prefillApplied.current = true
    if (!selection) {
      setError("Khung giờ hoặc bác sĩ được đề xuất không còn khả dụng. Vui lòng chọn lại giờ khám.")
      return
    }
    selectTimeSlot(selection.slot.startTime, selection.doctor.id)
  }, [slots, date, loadingSlots]) // eslint-disable-line react-hooks/exhaustive-deps

  const retryLoadSlots = () => {
    autoLoadedDateRef.current = ""
    setDate((curr) => {
      // Trigger Effect 2 bằng cách reset rồi re-set
      return curr
    })
    // Reset để Effect 1 chạy lại
    setSlotError("")
    setDates([])
    setDate("")
  }

  const healthPackageSchedule = healthPackage?.schedules?.find((s: any) => s.workDate?.slice(0, 10) === date) ?? null
  const healthPackageSlot = slots.find((s) => s.startTime === time) ?? null

  return {
    dates,
    setDates,
    date,
    setDate,
    slots,
    setSlots,
    time,
    setTime,
    monthIndex,
    setMonthIndex,
    availableDoctors,
    setAvailableDoctors,
    selectedDoctorSlotId,
    setSelectedDoctorSlotId,
    loadingSlots,
    slotError,
    retryLoadSlots,
    availableMonths,
    activeMonth,
    calendarGrid,
    chooseDate,
    selectTimeSlot,
    healthPackageSchedule,
    healthPackageSlot,
    // Đã loại bỏ healthPackageScheduleId: "" (fix #4 — luôn là "" → dead code)
  }
}
