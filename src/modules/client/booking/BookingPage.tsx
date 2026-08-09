"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState, useTransition } from "react"
import { useAuth } from "@/context/AuthContext"
import {
  createPatientProfileAction,
  createBookingAction,
  getAvailabilityAction,
  getDoctorsAction,
  getPatientProfilesAction,
  getScheduleDatesAction,
} from "./actions/booking.actions"
import type { Doctor, PatientProfile, TimeSlot } from "./services/bookingService"

const STEPS = ["Bác sĩ", "Thời gian", "Thông tin", "Hồ sơ", "Xác nhận"]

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
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [time, setTime] = useState("")
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [note, setNote] = useState("")
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [selectedProfileId, setSelectedProfileId] = useState("")
  const [profileGroup, setProfileGroup] = useState<"self" | "relative" | "new">("self")
  const [newProfile, setNewProfile] = useState({ fullName: "", dateOfBirth: "", gender: "" as "" | "MALE" | "FEMALE" | "OTHER", relationshipToAccount: "OTHER" })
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
      const result = await getScheduleDatesAction(doctor.id, doctor.branchId)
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
      const result = await getAvailabilityAction(doctor.id, doctor.branchId, value)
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
    if (step === 3) {
      setStep(4)
      startTransition(async () => {
        const result = await getPatientProfilesAction()
        if (!result.success) return setError(result.error)
        setProfiles(result.data)
        const main = result.data.find((item) => item.isMainProfile)
        setSelectedProfileId((current) => current || main?.id || "")
        setProfileGroup(main ? "self" : result.data.length ? "relative" : "new")
      })
      return
    }
    if (step === 4 && !selectedProfileId) return setError("Vui lòng chọn hoặc tạo hồ sơ người bệnh.")
    setStep((value) => value + 1)
  }

  const createProfile = () => {
    if (!newProfile.fullName.trim() || !newProfile.dateOfBirth) return setError("Vui lòng nhập họ tên và ngày sinh người bệnh.")
    setError("")
    startTransition(async () => {
      const result = await createPatientProfileAction({
        fullName: newProfile.fullName.trim(),
        dateOfBirth: newProfile.dateOfBirth,
        gender: newProfile.gender || undefined,
        relationshipToAccount: newProfile.relationshipToAccount,
        isMainProfile: profiles.length === 0 && newProfile.relationshipToAccount === "SELF",
      })
      if (!result.success) return setError(result.error)
      setProfiles((current) => [...current, result.data])
      setSelectedProfileId(result.data.id)
      setProfileGroup(result.data.isMainProfile ? "self" : "relative")
    })
  }

  const submit = () => {
    if (!doctor) return
    setError("")
    startTransition(async () => {
      const selectedSlot = slots.find((slot) => slot.startTime === time)
      if (!selectedSlot) return setError("Khung giờ đã chọn không còn hợp lệ.")
      if (!selectedProfileId) return setError("Hồ sơ người bệnh chưa được chọn.")
      const result = await createBookingAction({ patientProfileId: selectedProfileId, scheduleSlotId: selectedSlot.id, note })
      if (!result.success) return setError(result.error)
      setTicket(result.data.appointmentId)
      setStep(6)
    })
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-16 pt-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {step < 6 && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white px-4 py-5 shadow-sm sm:px-8">
            <div className="relative grid grid-cols-5">
              <div className="absolute left-[10%] right-[10%] top-5 h-0.5 bg-slate-200" />
              <div className="absolute left-[10%] top-5 h-0.5 bg-emerald-600 transition-all duration-500" style={{ width: `${((step - 1) / 4) * 80}%` }} />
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
          {step < 6 && (
            <header className="border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-white px-6 py-6 sm:px-10">
              <p className="mb-1 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Bước {step} / 5</p>
              <h1 className="text-2xl font-bold sm:text-3xl">{["Chọn chuyên khoa và bác sĩ", "Chọn lịch khám", "Thông tin liên hệ", "Chọn hồ sơ người bệnh", "Kiểm tra lịch hẹn"][step - 1]}</h1>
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
                  filteredDoctors.length ? <div className="grid gap-4 md:grid-cols-2">{filteredDoctors.map((item) => <button key={`${item.id}-${item.branchId}`} onClick={() => chooseDoctor(item)} className={`relative flex min-h-36 gap-4 rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${doctor?.id === item.id ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100" : "border-slate-200"}`}>
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-xl font-bold text-emerald-700">{item.firstName?.[0] || "BS"}</div>
                    <div><p className="font-bold text-slate-900">BS. {item.displayName}</p><p className="mt-1 text-sm font-medium text-emerald-700">{item.specialtyName}</p><p className="mt-2 text-xs text-slate-500">{item.experienceYears ?? 5} năm kinh nghiệm · ★ {item.rating ?? 4.8}</p><p className="mt-1 text-sm font-semibold">{money(item.consultationFee)}</p></div>
                    {doctor?.id === item.id && <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-emerald-600 text-xs text-white">✓</span>}
                  </button>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">Chưa có bác sĩ khả dụng. Hãy kiểm tra phân công bác sĩ theo cơ sở hoặc chạy <code className="rounded bg-slate-200 px-2 py-1">npm run seed:prisma</code> tại backend.</div>}
              </section>
            </div>}

            {step === 2 && <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
              <section><p className="mb-4 font-bold">Ngày bác sĩ có lịch</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{dates.map((item) => <button key={item} onClick={() => chooseDate(item)} className={`rounded-xl border px-3 py-4 text-sm font-semibold transition ${date === item ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 hover:border-emerald-400"}`}>{formatDate(item)}</button>)}</div>{loadingSlots && !date && <p className="text-sm text-slate-500">Đang tải lịch làm việc...</p>}</section>
              <section className="rounded-2xl bg-slate-50 p-5"><p className="mb-4 font-bold">Khung giờ còn trống</p>{!date ? <p className="text-sm text-slate-500">Chọn một ngày để xem giờ khám.</p> : loadingSlots ? <p className="text-sm text-slate-500">Đang kiểm tra giờ trống...</p> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{slots.map((item) => <button key={item.id} onClick={() => setTime(item.startTime)} className={`rounded-xl border px-3 py-3 text-sm font-bold ${time === item.startTime ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white hover:border-emerald-500"}`}><span>{item.startTime}–{item.endTime}</span><span className="mt-1 block text-[11px] font-medium opacity-75">Còn {item.remainingCapacity} chỗ</span></button>)}</div>}</section>
            </div>}

            {step === 3 && <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-bold">Họ và tên<input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
              <label className="space-y-2 text-sm font-bold">Số điện thoại<input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="0901234567" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
              <label className="space-y-2 text-sm font-bold sm:col-span-2">Lý do khám / triệu chứng<textarea value={note} onChange={(e) => setNote(e.target.value)} rows={5} placeholder="Mô tả ngắn tình trạng của bạn..." className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
            </div>}

            {step === 4 && <div className="mx-auto max-w-4xl">
              <div className="mb-6 grid gap-3 sm:grid-cols-3">{([ ["self", "Hồ sơ của tôi"], ["relative", "Hồ sơ người thân"], ["new", "Tạo hồ sơ mới"] ] as const).map(([id, title]) => <button key={id} onClick={() => { setProfileGroup(id); setSelectedProfileId(""); setError("") }} className={`rounded-2xl border p-5 text-left font-bold ${profileGroup === id ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100" : "border-slate-200"}`}>{title}</button>)}</div>
              {pending && !profiles.length && profileGroup !== "new" ? <p className="rounded-2xl bg-slate-50 p-8 text-center text-slate-500">Đang tải hồ sơ...</p> : profileGroup !== "new" ? <div className="grid gap-3 sm:grid-cols-2">
                {profiles.filter((profile) => profileGroup === "self" ? profile.isMainProfile : !profile.isMainProfile).map((profile) => <button key={profile.id} onClick={() => setSelectedProfileId(profile.id)} className={`relative rounded-2xl border p-5 text-left ${selectedProfileId === profile.id ? "border-emerald-500 bg-emerald-50" : "border-slate-200"}`}><p className="font-bold">{profile.fullName}</p><p className="mt-1 text-sm text-slate-500">Ngày sinh: {new Date(profile.dateOfBirth).toLocaleDateString("vi-VN")}</p>{selectedProfileId === profile.id && <span className="absolute right-4 top-4 text-emerald-600">✓</span>}</button>)}
                {!profiles.some((profile) => profileGroup === "self" ? profile.isMainProfile : !profile.isMainProfile) && <p className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Chưa có hồ sơ phù hợp. Hãy tạo hồ sơ mới.</p>}
              </div> : <div className="grid gap-4 rounded-2xl bg-slate-50 p-6 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-bold">Họ và tên<input value={newProfile.fullName} onChange={(e) => setNewProfile((value) => ({ ...value, fullName: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" /></label>
                <label className="space-y-2 text-sm font-bold">Ngày sinh<input type="date" max={new Date().toISOString().slice(0, 10)} value={newProfile.dateOfBirth} onChange={(e) => setNewProfile((value) => ({ ...value, dateOfBirth: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" /></label>
                <label className="space-y-2 text-sm font-bold">Giới tính<select value={newProfile.gender} onChange={(e) => setNewProfile((value) => ({ ...value, gender: e.target.value as typeof value.gender }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"><option value="">Không cung cấp</option><option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option></select></label>
                <label className="space-y-2 text-sm font-bold">Mối quan hệ<select value={newProfile.relationshipToAccount} onChange={(e) => setNewProfile((value) => ({ ...value, relationshipToAccount: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"><option value="SELF">Bản thân</option><option value="CHILD">Con</option><option value="PARENT">Cha / mẹ</option><option value="SPOUSE">Vợ / chồng</option><option value="OTHER">Người thân khác</option></select></label>
                <button type="button" disabled={pending} onClick={createProfile} className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white disabled:opacity-60 sm:col-span-2 sm:justify-self-start">{pending ? "Đang tạo..." : "Lưu và chọn hồ sơ"}</button>
              </div>}
            </div>}

            {step === 5 && doctor && <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 p-6 sm:p-8"><div className="flex items-center gap-4 border-b border-slate-100 pb-5"><div className="grid h-14 w-14 place-items-center rounded-xl bg-emerald-100 font-bold text-emerald-700">BS</div><div><p className="font-bold">BS. {doctor.displayName}</p><p className="text-sm text-emerald-700">{doctor.specialtyName}</p></div></div><dl className="mt-6 grid gap-5 sm:grid-cols-2"><div><dt className="text-xs font-bold uppercase text-slate-400">Thời gian</dt><dd className="mt-1 font-semibold">{time} · {formatDate(date, true)}</dd></div><div><dt className="text-xs font-bold uppercase text-slate-400">Phí khám</dt><dd className="mt-1 font-semibold">{money(doctor.consultationFee)}</dd></div><div><dt className="text-xs font-bold uppercase text-slate-400">Người bệnh</dt><dd className="mt-1 font-semibold">{profiles.find((profile) => profile.id === selectedProfileId)?.fullName || "—"}</dd><dd className="mt-1 text-sm text-slate-500">Liên hệ: {fullName} · {phone}</dd></div><div><dt className="text-xs font-bold uppercase text-slate-400">Ghi chú</dt><dd className="mt-1 text-sm text-slate-600">{note || "Không có"}</dd></div></dl></div>}

            {step === 6 && <section className="py-10 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-amber-100 text-4xl text-amber-700">⌛</div><h1 className="mt-6 text-3xl font-bold">Đang giữ chỗ thanh toán</h1><p className="mt-2 text-slate-500">Vị trí được giữ tối đa 10 phút. Lịch chỉ được xác nhận và sinh QR sau khi thanh toán thành công.</p><div className="mx-auto mt-7 max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6"><p className="text-xs font-bold uppercase tracking-widest text-amber-700">Mã lịch tạm</p><p className="mt-2 break-all font-mono text-sm font-black">{ticket}</p></div><div className="mt-8 flex justify-center gap-3"><Link href="/" className="rounded-xl bg-slate-100 px-6 py-3 font-semibold">Trang chủ</Link><Link href="/profile" className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white">Theo dõi thanh toán</Link></div></section>}
          </div>

          {step < 6 && <footer className="flex items-center justify-between border-t border-slate-100 px-6 py-5 sm:px-10"><button disabled={step === 1 || pending} onClick={() => { setError(""); setStep((value) => value - 1) }} className="rounded-xl px-5 py-3 font-semibold text-slate-600 disabled:invisible">Quay lại</button><div className="flex items-center gap-3">{step === 1 && !isAuthenticated && <Link href="/login?redirect=/dat-lich" className="text-sm font-semibold text-emerald-700">Chưa đăng nhập?</Link>}<button disabled={pending || (step === 4 && !selectedProfileId)} onClick={step === 5 ? submit : next} className="rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-60">{pending ? "Đang xử lý..." : step === 5 ? "Xác nhận đặt lịch" : "Tiếp tục"}</button></div></footer>}
        </div>
      </div>
    </main>
  )
}

