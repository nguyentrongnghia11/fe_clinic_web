'use client'

import { useEffect, useRef, useState } from 'react'
import { Calendar, Clock, RefreshCw, X } from 'lucide-react'
import { Button } from '@/modules/client/common/components/ui/Button'
import type { MyAppointment, TimeSlot } from '@/modules/client/booking/models/booking.model'
import {
  getBookingSlotsAction,
  rescheduleMyAppointmentAction,
} from '@/modules/client/booking/actions/booking.actions'

export function RescheduleModal({
  item,
  onClose,
  onSuccess,
  embedded = false,
}: {
  item: MyAppointment
  onClose: () => void
  onSuccess: (msg: string) => void
  embedded?: boolean
}) {
  const [availableDates, setAvailableDates] = useState<string[]>([])
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [selectedSlotId, setSelectedSlotId] = useState<string>('')
  const [reason, setReason] = useState<string>('')

  const [loadingDates, setLoadingDates] = useState<boolean>(true)
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false)
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const busy = useRef(false)

  const isPackage = Boolean(item.servicePackageId || item.healthPackage?.id)
  const targetPackageId = item.servicePackageId || item.healthPackage?.id
  const targetDoctorId = item.doctorId || item.doctor?.id
  const targetBranchId = item.branchId || item.branch?.id || ''

  // 1. Tải danh sách ngày làm việc khả dụng
  useEffect(() => {
    let cancelled = false
    async function loadDates() {
      setLoadingDates(true)
      setError('')
      try {
        let resDates: string[] = []
        if ((isPackage && targetPackageId) || targetDoctorId) {
          const res = await getBookingSlotsAction({
            bookingMethodCode: item.bookingMethod?.code,
            branchId: targetBranchId,
            doctorId: targetDoctorId,
            servicePackageId: isPackage ? targetPackageId : undefined,
          })
          if (!res.success) throw new Error(res.error)
          if (res.data) resDates = res.data.availableDates
        }

        if (!cancelled) {
          const todayStr = new Date().toISOString().slice(0, 10)
          const futureDates = resDates.filter((d) => d >= todayStr)
          setAvailableDates(futureDates)
          if (futureDates.length > 0) {
            setSelectedDate(futureDates[0])
          }
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Không tải được danh sách ngày khám')
      } finally {
        if (!cancelled) setLoadingDates(false)
      }
    }

    void loadDates()
    return () => {
      cancelled = true
    }
  }, [isPackage, targetPackageId, targetDoctorId, targetBranchId, item.bookingMethod?.code])

  // 2. Tải khung giờ khám (slots) khi chọn ngày
  useEffect(() => {
    if (!selectedDate) return
    let cancelled = false

    async function loadSlots() {
      setLoadingSlots(true)
      setSelectedSlotId('')
      setError('')
      try {
        let loadedSlots: TimeSlot[] = []
        if ((isPackage && targetPackageId) || targetDoctorId) {
          const res = await getBookingSlotsAction({
            bookingMethodCode: item.bookingMethod?.code,
            branchId: targetBranchId,
            date: selectedDate,
            doctorId: targetDoctorId,
            servicePackageId: isPackage ? targetPackageId : undefined,
          })
          if (!res.success) throw new Error(res.error)
          if (res.data?.slots) {
            loadedSlots = res.data.slots.flatMap((slot) =>
              slot.doctors.filter(doctor => doctor.doctorId === targetDoctorId).map((doctor) => ({
                id: doctor.slotId,
                startTime: slot.startTime,
                endTime: slot.endTime,
                capacity: doctor.remainingSlots,
                occupiedCount: 0,
                isAvailable: !slot.isFull && doctor.remainingSlots > 0,
                remainingCapacity: doctor.remainingSlots,
                doctorSlotId: doctor.slotId,
              })),
            )
          }
        }

        if (!cancelled) {
          const filtered = loadedSlots.map((s) => {
            const isCurrent = s.id === item.scheduleSlotId || s.doctorSlotId === item.scheduleSlotId
            return {
              ...s,
              isCurrentSlot: isCurrent,
            }
          })
          setSlots(filtered)
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Không tải được danh sách khung giờ')
      } finally {
        if (!cancelled) setLoadingSlots(false)
      }
    }

    void loadSlots()
    return () => {
      cancelled = true
    }
  }, [selectedDate, isPackage, targetPackageId, targetDoctorId, targetBranchId, item.scheduleSlotId, item.bookingMethod?.code])

  // 3. Xử lý bấm Xác nhận đổi lịch
  const handleConfirm = async () => {
    if (busy.current || loadingDates || loadingSlots) return
    if (!selectedSlotId) {
      setError('Vui lòng chọn khung giờ khám mới')
      return
    }

    busy.current = true
    setSubmitting(true)
    setError('')
    try {
      const res = await rescheduleMyAppointmentAction(item.id, selectedSlotId, reason.trim() || undefined)
      if (res.success) {
        onSuccess(res.data?.message || 'Đổi lịch khám thành công')
      } else {
        setError(res.error || 'Không thể đổi lịch khám. Vui lòng thử lại.')
      }
    } catch (err: any) {
      setError(err.message || 'Lỗi kết nối máy chủ')
    } finally {
      busy.current = false
      setSubmitting(false)
    }
  }

  const remainingReschedules = 2 - (item.rescheduleCount || 0)

  // Xử lý hiển thị chuẩn tên bác sĩ / dịch vụ
  const rawDoctorName = item.doctor?.fullName || ''
  const cleanDoctorName = rawDoctorName.replace(/^(BS\.?\s*)+/i, '')
  const doctorOrServiceName = item.doctor
    ? `BS. ${cleanDoctorName}`
    : item.healthPackage?.name || item.service?.name || 'Khám chuyên khoa'

  // Format ngày dạng: Thứ, Ngày/Tháng
  const formatDayLabel = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
      const dayName = dayNames[d.getDay()]
      const [, m, day] = dateStr.split('-')
      return { dayName, dateFormatted: `${day}/${m}` }
    } catch {
      return { dayName: '', dateFormatted: dateStr }
    }
  }

  return (
    <div className={embedded ? '' : "fixed inset-0 z-[10000] grid place-items-center overflow-y-auto bg-slate-950/60 p-3 sm:p-4"} onClick={embedded || submitting ? undefined : onClose}>
      <section
        className={embedded ? "relative text-left" : "relative my-auto w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 text-left shadow-2xl max-h-[92vh] overflow-y-auto"}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng */}
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-3.5 top-3.5 p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Tiêu đề Modal */}
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-2.5 pr-6">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/5 text-brand border border-brand/20">
            <RefreshCw className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">Đổi lịch khám</h3>
            <p className="text-[10px] text-slate-400 font-mono">Mã hẹn: #{item.bookingCode || item.id}</p>
          </div>
        </div>

        {/* Khối tóm tắt ca khám & chính sách (gọn gàng 1 khối) */}
        <div className="mt-4 space-y-2 border-b border-slate-200 pb-4 text-xs leading-5 text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 shrink-0">Bác sĩ / Dịch vụ:</span>
            <span className="font-semibold text-slate-800 truncate text-right">{doctorOrServiceName}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 shrink-0">Lịch hiện tại:</span>
            <span className="font-bold text-slate-900 truncate text-right">
              {item.startTime ? `${item.startTime}–${item.endTime}, ` : ''}{item.appointmentDate}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200/60 pt-1 text-[10px]">
            <span className="font-medium text-[var(--color-brand-dark)] bg-brand/5 border border-brand/20 px-1.5 py-0.5 rounded">
              Lượt đổi: còn {remainingReschedules}/2 lần
            </span>
            <span className="text-amber-700 font-medium">
              * Đổi trước giờ khám ≥ 6h
            </span>
          </div>
        </div>

        {/* 1. Chọn ngày mới (Thanh lướt ngang tinh gọn) */}
        <div className="mt-2.5">
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-brand" />
              1. Chọn ngày khám mới
            </label>
            {selectedDate && (
              <span className="text-[10px] text-[var(--color-brand-dark)] font-semibold">{selectedDate}</span>
            )}
          </div>

          {loadingDates ? (
            <div className="py-2.5 text-center text-xs text-slate-400">Đang tải ngày...</div>
          ) : availableDates.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-2 text-center text-xs text-slate-400">
              Hiện chưa có ngày khám khả dụng khác.
            </div>
          ) : (
            <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {availableDates.map((dateStr) => {
                const { dayName, dateFormatted } = formatDayLabel(dateStr)
                const isSelected = selectedDate === dateStr
                return (
                  <button
                    key={dateStr}
                    type="button"
                    disabled={submitting}
                    onClick={() => { setSelectedSlotId(''); setSelectedDate(dateStr) }}
                    className={`w-14 shrink-0 rounded-lg py-2 text-center transition border text-xs ${
                      isSelected
                        ? 'border-brand bg-brand text-white font-bold shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`text-[9px] uppercase font-semibold ${isSelected ? 'text-white/90' : 'text-slate-400'}`}>
                      {dayName}
                    </div>
                    <div className="text-[11px] font-bold">{dateFormatted}</div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* 2. Chọn khung giờ (Lưới 4 cột nhỏ gọn) */}
        {selectedDate && (
          <div className="mt-2">
            <label className="text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-brand" />
              2. Chọn khung giờ mới
            </label>
            {loadingSlots ? (
              <div className="py-2.5 text-center text-xs text-slate-400">Đang tải khung giờ...</div>
            ) : slots.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-2 text-center text-xs text-slate-400">
                Ngày này không còn khung giờ trống.
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-0.5 [scrollbar-width:thin]">
                {slots.map((slot) => {
                  const isCurrent = (slot as any).isCurrentSlot
                  const isFull = !slot.isAvailable || slot.remainingCapacity <= 0
                  const isSelected = selectedSlotId === slot.id
                  const disabled = isCurrent || isFull || submitting

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`rounded-lg py-2 px-1 text-center transition border text-xs ${
                        isCurrent
                          ? 'border-slate-100 bg-slate-100 text-slate-400 cursor-not-allowed'
                          : isFull
                          ? 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed line-through'
                          : isSelected
                          ? 'border-brand bg-brand/5 text-[var(--color-brand-dark)] font-bold ring-1.5 ring-brand/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold text-[11px]">{slot.startTime}</div>
                      <div className="text-[8.5px] text-slate-400 leading-tight">
                        {isCurrent ? 'Hiện tại' : isFull ? 'Hết' : `Còn ${slot.remainingCapacity}`}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* 3. Lý do đổi lịch (gọn gàng 1 dòng) */}
        <div className="mt-2">
          <label className="text-[10px] font-semibold text-slate-500 mb-0.5 block">
            Lý do đổi lịch <span className="text-slate-400 font-normal">(không bắt buộc)</span>
          </label>
          <input
            maxLength={500}
            disabled={submitting}
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ví dụ: Bận việc đột xuất, dời ngày..."
            className="h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand focus:ring-1 focus:ring-brand/20"
          />
        </div>

        {/* Thông báo lỗi nếu có */}
        {selectedSlotId && !loadingSlots && <div className="mt-4 space-y-1 border-l-2 border-brand pl-3 text-xs leading-5 text-slate-600">
          <p className="font-semibold">Xác nhận lịch mới cho {item.patient.fullName}</p>
          <p>{selectedDate} · {slots.find(slot => slot.id === selectedSlotId)?.startTime}–{slots.find(slot => slot.id === selectedSlotId)?.endTime}</p>
          <p>Giữ nguyên bác sĩ, cơ sở, dịch vụ, hình thức khám và chi phí của lịch đã đặt.</p>
        </div>}
        {error && (
          <div className="mt-2 rounded-lg border border-red-200 bg-red-50 p-2 text-[11px] text-red-700">
            {error}
          </div>
        )}

        {/* Nút hành động */}
        <div className="mt-3 flex gap-2 pt-2.5 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 h-10 text-xs font-semibold rounded-lg"
          >
            Đóng
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleConfirm}
            isLoading={submitting}
            disabled={!selectedSlotId || submitting || loadingDates || loadingSlots}
            className="flex-1 h-10 text-xs font-semibold rounded-lg"
          >
            Xác nhận đổi lịch
          </Button>
        </div>
      </section>
    </div>
  )
}
