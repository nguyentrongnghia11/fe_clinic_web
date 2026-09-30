"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import type { Doctor, SpecialtyService, TimeSlot as Slot, CalculatedSlot } from "../services/bookingService"
import { getBookingSlotsAction } from "../actions/booking.actions"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"

export interface UseBookingScheduleOptions {
  isHealthPackage: boolean
  isDoctorShiftBooking: boolean
  choosesDoctor: boolean
  doctor: Doctor | null
  specialtyService: SpecialtyService | null
  healthPackage: HealthPackage | null
  selectedBranchId: string
  healthPackageBranchId: string
  selectedSpecialtyId: string
  setError: (msg: string) => void
  handleActionError: (msg: string) => void
}

/** Map CalculatedSlot (từ BFF) sang TimeSlot shape dùng trong UI */
function mapCalculatedSlots(
  calculatedSlots: CalculatedSlot[],
  doctor: Doctor | null,
): Slot[] {
  return calculatedSlots.map((s) => ({
    id: s.representativeSlotId || `${s.startTime}`,
    startTime: s.startTime,
    endTime: s.endTime,
    isAvailable: !s.isFull,
    capacity: s.totalCapacity,
    occupiedCount: s.occupiedCount,
    remainingCapacity: s.remainingSlots,
    doctorSlotId: s.representativeSlotId,
    doctor: s.doctors?.[0]
      ? ({
          id: s.doctors[0].doctorId,
          displayName: s.doctors[0].doctorName,
          consultationFee: s.doctors[0].consultationFee,
        } as any)
      : doctor || undefined,
  }))
}

export function useBookingSchedule({
  isHealthPackage,
  isDoctorShiftBooking,
  choosesDoctor,
  doctor,
  specialtyService,
  healthPackage,
  selectedBranchId,
  healthPackageBranchId,
  selectedSpecialtyId,
  setError,
  handleActionError,
}: UseBookingScheduleOptions) {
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

  const activeBranchId = selectedBranchId || healthPackageBranchId || doctor?.branchId || undefined
  const activeSpecialtyId = selectedSpecialtyId || undefined
  const activeDoctorId = (choosesDoctor || isDoctorShiftBooking) ? doctor?.id : undefined
  const activePackageId = specialtyService?.id || healthPackage?.id || undefined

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

    void getBookingSlotsAction({
      branchId: activeBranchId,
      specialtyId: activeSpecialtyId,
      doctorId: activeDoctorId,
      servicePackageId: activePackageId,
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
        setDates(res.data.availableDates)
        const firstDate = res.data.availableDates[0]

        // Tự động chọn ngày: giữ ngày hiện tại nếu vẫn hợp lệ, ngược lại chọn ngày đầu tiên
        // Dùng current state qua callback để tránh stale closure
        let targetDate = firstDate
        setDate((curr) => {
          if (curr && res.data.availableDates.includes(curr)) {
            targetDate = curr
          }
          return targetDate
        })

        // Chỉ dùng slots từ response này nếu target là firstDate
        // (backend trả slots của firstDate khi không truyền date param)
        // Nếu target là ngày khác → Effect 2 sẽ tự fetch đúng slots
        if (targetDate === firstDate && res.data.slots?.length) {
          autoLoadedDateRef.current = firstDate
          setSlots(mapCalculatedSlots(res.data.slots, doctor))
        } else if (targetDate !== firstDate) {
          // Để Effect 2 load slots cho targetDate (không set autoLoadedDateRef)
          setSlots([])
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
  }, [activeBranchId, activeSpecialtyId, activeDoctorId, activePackageId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─────────────────────────────────────────────────────────────
  // Effect 2: User chủ động chọn ngày khác → tải slots mới
  // Bỏ qua nếu ngày này đã được Effect 1 load sẵn
  // ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!date || date === autoLoadedDateRef.current) return

    let isCancelled = false
    setLoadingSlots(true)
    setSlotError("")

    void getBookingSlotsAction({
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
        setSlots(mapCalculatedSlots(res.data.slots, doctor))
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
    setDate(newDate)
    setTime("")
    setSelectedDoctorSlotId("")
    setAvailableDoctors([])
    setError("")
    setSlotError("")
  }

  const selectTimeSlot = (timeStr: string) => {
    setTime(timeStr)
    setError("")
    const matchedSlot = slots.find((s) => s.startTime === timeStr)
    if (matchedSlot?.doctorSlotId) {
      setSelectedDoctorSlotId(matchedSlot.doctorSlotId)
    }
  }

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
