"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState, useTransition } from "react"
import { useAuth } from "@/context/AuthContext"
import {
  createBookingAction,
  getAvailabilityAction,
  getDoctorsAction,
  getScheduleDatesAction,
} from "./actions/booking.actions"
import type { Doctor } from "./services/bookingService"

const STEPS = ["Bác sĩ", "Thời gian", "Thông tin", "Xác nhận"]

const formatDate = (value: string, full = false) =>
  new Intl.DateTimeFormat("vi-VN", full
    ? { weekday: "long", day: "2-digit", month: "long", year: "numeric" }
    : { weekday: "short", day: "2-digit", month: "2-digit" },
  ).format(new Date(`${value}T00:00:00`))

const money = (value: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value)

export default function BookingPage() {
  const searchParams = useSearchParams()
  const { isAuthenticated, user } = useAuth()
  const [pending, startTransition] = useTransition()
  const [step, setStep] = useState(1)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [specialty, setSpecialty] = useState("")
  const [dates, setDates] = useState<string[]>([])
  const [date, setDate] = useState("")
  const [slots, setSlots] = useState<string[]>([])
  const [time, setTime] = useState("")
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [ticket, setTicket] = useState("")

  useEffect(() => {
    setFullName(user?.fullName ?? "")
  }, [user])

  useEffect(() => {
    startTransition(async () => {
      const result = await getDoctorsAction()
      setLoadingDoctors(false)
      if (!result.success) return setError(result.error)
      setDoctors(result.data)
      const requestedId = searchParams.get("doctor")
      const requested = requestedId ? result.data.find((item) => item.id === requestedId) : undefined
      if (requested) {
        setDoctor(requested)
        setSpecialty(requested.specialtyName)
      } else if (result.data[0]) {
        setSpecialty(result.data[0].specialtyName)
      }
    })
  }, [searchParams])

  const specialties = useMemo(
    () => [...new Set(doctors.map((item) => item.specialtyName).filter(Boolean))],
    [doctors],
  )
  const filteredDoctors = doctors.filter((item) => item.specialtyName === specialty)

  const chooseDoctor = (item: Doctor) => {
    setDoctor(item)
    setDates([])
    setDate("")
    setTime("")
    setError("")
  }

  const goToSchedule = () => {
    if (!doctor) return setError("Vui lòng chọn bác sĩ.")
    if (!isAuthenticated) return setError("Vui lòng đăng nhập trước khi chọn lịch khám.")
    setError("")
    setStep(2)
    setLoadingSlots(true)
    startTransition(async () => {
      const result = await getScheduleDatesAction(doctor.id)
      setLoadingSlots(false)
      if (!result.success) return setError(result.error)
      setDates(result.data)
      if (!result.data.length) setError("Bác sĩ chưa có lịch làm việc trong 28 ngày tới.")
    })
  }

  const chooseDate = (value: string) => {
    if (!doctor) return
    setDate(value)
    setTime("")
    setSlots([])
    setError("")
    setLoadingSlots(true)
    startTransition(async () => {
      const result = await getAvailabilityAction(doctor.id, value)
      setLoadingSlots(false)
      if (!result.success) return setError(result.error)
      setSlots(result.data.slots)
      if (!result.data.slots.length) setError("Ngày này đã hết khung giờ trống.")
    })
  }

  const next = () => {
    setError("")
    if (step === 1) return goToSchedule()
    if (step === 2 && (!date || !time)) return setError("Vui lòng chọn ngày và giờ khám.")
    if (step === 3 && (!fullName.trim() || !/^0\d{9}$/.test(phone))) return setError("Nhập họ tên và số điện thoại 10 chữ số.")
    setStep((value) => value + 1)
  }

  const submit = () => {
    if (!doctor) return
    setError("")
    startTransition(async () => {
      const result = await createBookingAction({ doctorId: doctor.id, appointmentDate: date, startTime: time, note })
      if (!result.success) return setError(result.error)
      setTicket(result.data.appointment.ticket)
      setStep(5)
    })
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-16 pt-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {step < 5 && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white px-4 py-5 shadow-sm sm:px-8">
            <div className="relative grid grid-cols-4">
              <div className="absolute left-[12.5%] right-[12.5%] top-5 h-0.5 bg-slate-200" />
              <div className="absolute left-[12.5%] top-5 h-0.5 bg-emerald-600 transition-all duration-500" style={{ width: `${((step - 1) / 3) * 75}%` }} />
              {STEPS.map((label, index) => {
                const number = index + 1
                const done = number < step
                const active = number === step
                return (
                  <div className="relative z-10 flex flex-col items-center gap-2" key={label}>
                    <span className={`grid h-10 w-10 place-items-center rounded-full border-2 text-sm font-bold transition ${done || active ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-400"}`}>
                      {done ? "✓" : number}
                    </span>
                    <span className={`text-center text-[11px] font-semibold sm:text-sm ${active ? "text-emerald-700" : done ? "text-slate-700" : "text-slate-400"}`}>{label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_20px_60px_-30px_rgba(15,23,42,.3)]">
          {step < 5 && (
            <header className="border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-white px-6 py-6 sm:px-10">
              <p className="mb-1 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Bước {step} / 4</p>
              <h1 className="text-2xl font-bold sm:text-3xl">{["Chọn chuyên khoa và bác sĩ", "Chọn lịch khám", "Thông tin bệnh nhân", "Kiểm tra lịch hẹn"][step - 1]}</h1>
            </header>
          )}

          <div className="min-h-[420px] p-6 sm:p-10">
            {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

            {step === 1 && <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
              <aside>
                <p className="mb-3 text-sm font-bold text-slate-700">Chuyên khoa</p>
                <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col">
                  {specialties.map((item) => <button key={item} onClick={() => { setSpecialty(item); setDoctor(null) }} className={`whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${specialty === item ? "bg-emerald-600 text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"}`}>{item}</button>)}
                </div>
              </aside>
              <section>
                <div className="mb-4 flex items-center justify-between"><p className="font-bold">Bác sĩ phù hợp</p><span className="text-sm text-slate-500">{filteredDoctors.length} bác sĩ</span></div>
                {loadingDoctors || pending && !doctors.length ? <div className="grid gap-4 md:grid-cols-2">{[1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-100" />)}</div> :
                  filteredDoctors.length ? <div className="grid gap-4 md:grid-cols-2">{filteredDoctors.map((item) => <button key={item.id} onClick={() => chooseDoctor(item)} className={`relative flex min-h-36 gap-4 rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${doctor?.id === item.id ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100" : "border-slate-200"}`}>
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-xl font-bold text-emerald-700">{item.firstName?.[0] || "BS"}</div>
                    <div><p className="font-bold text-slate-900">BS. {item.displayName}</p><p className="mt-1 text-sm font-medium text-emerald-700">{item.specialtyName}</p><p className="mt-2 text-xs text-slate-500">{item.experienceYears ?? 5} năm kinh nghiệm · ★ {item.rating ?? 4.8}</p><p className="mt-1 text-sm font-semibold">{money(item.consultationFee)}</p></div>
                    {doctor?.id === item.id && <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-emerald-600 text-xs text-white">✓</span>}
                  </button>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">Chưa có bác sĩ. Hãy chạy <code className="rounded bg-slate-200 px-2 py-1">npm run seed:booking</code> tại backend.</div>}
              </section>
            </div>}

            {step === 2 && <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
              <section><p className="mb-4 font-bold">Ngày bác sĩ có lịch</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{dates.map((item) => <button key={item} onClick={() => chooseDate(item)} className={`rounded-xl border px-3 py-4 text-sm font-semibold transition ${date === item ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 hover:border-emerald-400"}`}>{formatDate(item)}</button>)}</div>{loadingSlots && !date && <p className="text-sm text-slate-500">Đang tải lịch làm việc...</p>}</section>
              <section className="rounded-2xl bg-slate-50 p-5"><p className="mb-4 font-bold">Khung giờ còn trống</p>{!date ? <p className="text-sm text-slate-500">Chọn một ngày để xem giờ khám.</p> : loadingSlots ? <p className="text-sm text-slate-500">Đang kiểm tra giờ trống...</p> : <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{slots.map((item) => <button key={item} onClick={() => setTime(item)} className={`rounded-xl border px-3 py-3 text-sm font-bold ${time === item ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white hover:border-emerald-500"}`}>{item}</button>)}</div>}</section>
            </div>}

            {step === 3 && <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-bold">Họ và tên<input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
              <label className="space-y-2 text-sm font-bold">Số điện thoại<input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="0901234567" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
              <label className="space-y-2 text-sm font-bold sm:col-span-2">Lý do khám / triệu chứng<textarea value={note} onChange={(e) => setNote(e.target.value)} rows={5} placeholder="Mô tả ngắn tình trạng của bạn..." className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
            </div>}

            {step === 4 && doctor && <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 p-6 sm:p-8"><div className="flex items-center gap-4 border-b border-slate-100 pb-5"><div className="grid h-14 w-14 place-items-center rounded-xl bg-emerald-100 font-bold text-emerald-700">BS</div><div><p className="font-bold">BS. {doctor.displayName}</p><p className="text-sm text-emerald-700">{doctor.specialtyName}</p></div></div><dl className="mt-6 grid gap-5 sm:grid-cols-2"><div><dt className="text-xs font-bold uppercase text-slate-400">Thời gian</dt><dd className="mt-1 font-semibold">{time} · {formatDate(date, true)}</dd></div><div><dt className="text-xs font-bold uppercase text-slate-400">Phí khám</dt><dd className="mt-1 font-semibold">{money(doctor.consultationFee)}</dd></div><div><dt className="text-xs font-bold uppercase text-slate-400">Bệnh nhân</dt><dd className="mt-1 font-semibold">{fullName} · {phone}</dd></div><div><dt className="text-xs font-bold uppercase text-slate-400">Ghi chú</dt><dd className="mt-1 text-sm text-slate-600">{note || "Không có"}</dd></div></dl></div>}

            {step === 5 && <section className="py-10 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-4xl text-emerald-700">✓</div><h1 className="mt-6 text-3xl font-bold">Đặt lịch thành công</h1><p className="mt-2 text-slate-500">Lịch hẹn đang chờ phòng khám xác nhận.</p><div className="mx-auto mt-7 max-w-sm rounded-2xl border border-emerald-200 bg-emerald-50 p-6"><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Mã phiếu khám</p><p className="mt-2 font-mono text-2xl font-black">{ticket}</p></div><div className="mt-8 flex justify-center gap-3"><Link href="/" className="rounded-xl bg-slate-100 px-6 py-3 font-semibold">Trang chủ</Link><Link href="/profile" className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white">Lịch của tôi</Link></div></section>}
          </div>

          {step < 5 && <footer className="flex items-center justify-between border-t border-slate-100 px-6 py-5 sm:px-10"><button disabled={step === 1 || pending} onClick={() => { setError(""); setStep((value) => value - 1) }} className="rounded-xl px-5 py-3 font-semibold text-slate-600 disabled:invisible">Quay lại</button><div className="flex items-center gap-3">{step === 1 && !isAuthenticated && <Link href="/login?redirect=/dat-lich" className="text-sm font-semibold text-emerald-700">Chưa đăng nhập?</Link>}<button disabled={pending} onClick={step === 4 ? submit : next} className="rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60">{pending ? "Đang xử lý..." : step === 4 ? "Xác nhận đặt lịch" : "Tiếp tục"}</button></div></footer>}
        </div>
      </div>
    </main>
  )
}
