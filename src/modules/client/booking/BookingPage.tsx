"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface Doctor {
  id: string;
  _id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  bio: string;
  specialtyName: string;
  deptName: string;
  experienceYears?: number;
  avatarUrl?: string;
  rating?: number;
}

const SPECIALTIES = [
  "Nội Tổng Quát",
  "Tim Mạch",
  "Nhi Khoa",
  "Thần Kinh",
  "Sản Phụ Khoa",
  "Da Liễu",
];

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "13:30",
  "14:30",
  "15:30",
  "16:30",
];

const BookingPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, token, user } = useAuth();

  const doctorQueryParam = searchParams.get("doctor") || "";
  const clinicQueryParam = searchParams.get("clinic") || "";

  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Form State
  const [selectedSpecialty, setSelectedSpecialty] = useState("Nội Tổng Quát");
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successTicket, setSuccessTicket] = useState("");

  // Fetch doctors on mount
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/doctors`);
        const data = await res.json();
        if (data && data.doctors) {
          const enriched = data.doctors.map((doc: any, index: number) => ({
            ...doc,
            rating: doc.rating || parseFloat((4.5 + (index % 6) * 0.1).toFixed(1)),
            experienceYears: doc.experienceYears || (5 + (index % 15)),
            avatarUrl: doc.avatarUrl || `https://lh3.googleusercontent.com/aida-public/${
              index % 2 === 0
                ? "AB6AXuAK2RCpBNrkrgPzqUxS_0SYIOXe1Lw2xqu4SYQkya-tetMZqSStq4ENq3F_iqdAoC6_2s_MnhqA4cgaAXBsa4oBrX6VbmAkK2LAePGL6LMcNkpmi43XasW8fPSDXssxfrcLSx5MYIf9zG1ON1Og9lJRT6-q6f43r6rHXpoF9-CtcsIzZVWlGIdSDsaeX-MD81Jo3xwPETNvIpPuRZyAyjvKXf55r3j3y62PKrlGRwNe-A05heYIUqGyZYqIp82kJ4c2eWaRRvQL"
                : "AB6AXuCJGsbJ63Kv00xuTKXAGSW4ZJnr6R8ey3IUUfu7nEuiRWvlIRVEHeBuX7BPBKCZnVQgjko-HjNukDZtzXQ8GH9UDBIPUdEXopNdXCoDQ5Jh1TTX-ERm2gWAAQeTiUjhA0goWl8rIc-pgJ07ZUS_B0MepRU910AuXJzgcLWgp2Ml5Nc0oC61xd7IdwlKji7jiyhz8qKPWhpg0MSH5uiyVzdQ6pQK9Pld1N23Ebi8om1JKqa7Qh0NDXitO03bWXLdjPR79TPk2r4e"
            }`,
            bio: doc.bio || `Bác sĩ chuyên khoa giàu kinh nghiệm, tận tụy chăm sóc bệnh nhân.`,
          }));
          setDoctors(enriched);

          // If doctor query param exists, auto-select it
          if (doctorQueryParam) {
            const found = enriched.find((d: any) => d.id === doctorQueryParam || d._id === doctorQueryParam);
            if (found) {
              setSelectedDoctor(found);
              setSelectedSpecialty(found.specialtyName);
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, [doctorQueryParam]);

  // Sync patient info if authenticated
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
    }
  }, [user]);

  const filteredDoctors = doctors.filter(
    (d) => d.specialtyName.toLowerCase() === selectedSpecialty.toLowerCase()
  );

  const handleNextStep = () => {
    if (step === 1 && !selectedDoctor) {
      setErrorMsg("Vui lòng chọn bác sĩ trước khi tiếp tục.");
      return;
    }
    if (step === 2 && (!selectedDate || !selectedTime)) {
      setErrorMsg("Vui lòng chọn ngày và giờ khám.");
      return;
    }
    if (step === 3 && (!fullName || !phoneNumber)) {
      setErrorMsg("Vui lòng nhập đầy đủ thông tin cá nhân.");
      return;
    }
    setErrorMsg("");
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setErrorMsg("");
    setStep((prev) => prev - 1);
  };

  const handleSubmitBooking = async () => {
    if (!isAuthenticated) {
      setErrorMsg("Bạn phải đăng nhập tài khoản bệnh nhân để đặt lịch.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const activeToken = token || localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/appointments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeToken}`,
          },
          body: JSON.stringify({
            doctorId: selectedDoctor?.id || selectedDoctor?._id,
            appointmentDate: selectedDate,
            startTime: selectedTime,
            note: reason,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Đặt lịch thất bại.");
      }

      setSuccessTicket(data.ticket);
      setStep(5);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Đã xảy ra lỗi khi kết nối với máy chủ.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-neutral-50 min-h-screen text-on-surface font-body-md pt-[110px] pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Tracker */}
        {step <= 4 && (
          <div className="mb-12">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-1/2 left-0 w-full h-0.5 bg-neutral-200 -z-10 -translate-y-1/2" />
              <div
                className="absolute top-1/2 left-0 h-0.5 bg-brand -z-10 -translate-y-1/2 transition-all duration-500"
                style={{ width: `${((step - 1) / 3) * 100}%` }}
              />
              {[
                { number: 1, label: "Chuyên Khoa" },
                { number: 2, label: "Thời Gian" },
                { number: 3, label: "Thông Tin" },
                { number: 4, label: "Xác Nhận" },
              ].map((s) => (
                <div key={s.number} className="flex flex-col items-center gap-2 bg-neutral-50 px-2">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-4 transition-all duration-300 ${
                      step >= s.number
                        ? "bg-brand text-white border-white shadow-md scale-105"
                        : "bg-neutral-200 text-neutral-500 border-neutral-100"
                    }`}
                  >
                    {s.number}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${step >= s.number ? "text-brand" : "text-neutral-400"}`}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Form Canvas */}
        <div className="bg-white rounded-3xl shadow-soft border border-neutral-200 p-8 min-h-[500px] flex flex-col justify-between">
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-semibold flex items-center gap-2 border border-red-100">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <section className="space-y-8 animate-fade-in">
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-charcoal-900">Chọn Chuyên Khoa & Bác Sĩ</h2>
                <p className="text-neutral-500 text-sm">Vui lòng chọn chuyên khoa y tế và bác sĩ mong muốn điều trị.</p>
              </div>
              <div className="space-y-6">
                <div className="max-w-md space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Chuyên Khoa</label>
                  <select
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800 appearance-none cursor-pointer"
                    value={selectedSpecialty}
                    onChange={(e) => {
                      setSelectedSpecialty(e.target.value);
                      setSelectedDoctor(null);
                    }}
                  >
                    {SPECIALTIES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Bác Sĩ Khả Dụng</label>
                  {loadingDoctors ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                      {[1, 2].map((i) => (
                        <div key={i} className="border border-neutral-200 rounded-2xl p-4 h-24 bg-neutral-100" />
                      ))}
                    </div>
                  ) : filteredDoctors.length === 0 ? (
                    <div className="text-center p-8 bg-neutral-50 border border-neutral-200 rounded-2xl">
                      <p className="text-neutral-500 text-sm">Không tìm thấy bác sĩ nào trong chuyên khoa này.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredDoctors.map((doc) => (
                        <div
                          key={doc.id}
                          onClick={() => setSelectedDoctor(doc)}
                          className={`group border rounded-2xl p-4 flex gap-4 cursor-pointer transition-all hover:-translate-y-0.5 ${
                            selectedDoctor?.id === doc.id
                              ? "border-brand bg-emerald-50/50 shadow-soft"
                              : "border-neutral-200 hover:border-brand hover:bg-neutral-50"
                          }`}
                        >
                          <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border border-neutral-100">
                            <img className="w-full h-full object-cover" alt={doc.displayName} src={doc.avatarUrl} />
                          </div>
                          <div className="flex-grow space-y-1 min-w-0">
                            <h3 className="font-bold text-charcoal-900 group-hover:text-brand transition-colors truncate">
                              {doc.displayName}
                            </h3>
                            <p className="text-xs text-neutral-400 truncate">{doc.specialtyName} • {doc.experienceYears} năm kinh nghiệm</p>
                            <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              <span>{doc.rating}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <section className="space-y-8 animate-fade-in">
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-charcoal-900">Chọn Ngày & Giờ Khám</h2>
                <p className="text-neutral-500 text-sm">Vui lòng chọn thời gian khám phù hợp với bạn.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Ngày Hẹn</label>
                  <input
                    type="date"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Giờ Hẹn</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTime(t)}
                        className={`py-3 rounded-xl border text-center font-bold text-xs transition-all ${
                          selectedTime === t
                            ? "bg-brand border-brand text-white shadow-soft"
                            : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50 hover:border-brand"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <section className="space-y-8 animate-fade-in">
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-charcoal-900">Thông Tin Bệnh Nhân</h2>
                <p className="text-neutral-500 text-sm">Vui lòng xác nhận thông tin người đăng ký khám.</p>
              </div>
              {isAuthenticated ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Họ và Tên</label>
                    <input
                      type="text"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Số Điện Thoại</label>
                    <input
                      type="tel"
                      placeholder="Nhập số điện thoại..."
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Triệu chứng / Ghi chú</label>
                    <textarea
                      rows={4}
                      placeholder="Mô tả ngắn triệu chứng hoặc lý do khám..."
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 space-y-4">
                  <svg className="w-16 h-16 text-neutral-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <h3 className="text-lg font-bold text-charcoal-900">Yêu cầu Đăng Nhập</h3>
                  <p className="text-neutral-500 text-sm max-w-sm mx-auto">Vui lòng đăng nhập bằng tài khoản Bệnh nhân để tiếp tục đặt lịch khám y tế trực tuyến.</p>
                  <Link
                    href={`/login?redirect=/dat-lich`}
                    className="bg-brand text-white px-8 py-3 rounded-xl font-bold text-sm inline-block shadow-md hover:bg-emerald-700 transition-colors"
                  >
                    Đăng nhập ngay
                  </Link>
                </div>
              )}
            </section>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <section className="space-y-8 animate-fade-in">
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-charcoal-900">Xác Nhận & Đăng Ký</h2>
                <p className="text-neutral-500 text-sm">Vui lòng xem lại chi tiết lịch hẹn khám trước khi xác nhận.</p>
              </div>
              <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Bác sĩ khám</span>
                    <span className="font-bold text-charcoal-900 text-base">{selectedDoctor?.displayName}</span>
                    <span className="text-xs text-neutral-500 block">{selectedDoctor?.specialtyName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Thời gian hẹn</span>
                    <span className="font-bold text-charcoal-900 text-base">
                      {selectedTime} • {selectedDate ? new Date(selectedDate).toLocaleDateString("vi-VN", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ""}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Bệnh nhân</span>
                    <span className="font-bold text-charcoal-900 text-base">{fullName}</span>
                    <span className="text-xs text-neutral-500 block">SĐT: {phoneNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Ghi chú lâm sàng</span>
                    <p className="text-sm text-neutral-600 italic leading-relaxed">{reason || "Không có ghi chú."}</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* STEP 5: SUCCESS */}
          {step === 5 && (
            <section className="text-center py-12 space-y-6 animate-scale-in">
              <div className="w-20 h-20 bg-emerald-50 text-brand rounded-full flex items-center justify-center mx-auto border-4 border-emerald-100 shadow-soft">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-charcoal-900">Đặt Lịch Thành Công!</h2>
                <p className="text-neutral-500 text-sm max-w-md mx-auto">
                  Mã số phiếu khám của bạn đã được khởi tạo. Thông tin chi tiết lịch hẹn đã được gửi đến email cá nhân của bạn.
                </p>
              </div>
              <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100 max-w-sm mx-auto text-center">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block mb-1">MÃ SỐ PHIẾU KHÁM</span>
                <span className="text-2xl font-mono font-black text-charcoal-900 tracking-wide">{successTicket}</span>
              </div>
              <div className="pt-6 flex justify-center gap-4">
                <Link href="/" className="bg-brand text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-md hover:bg-emerald-700 transition-colors">
                  Về trang chủ
                </Link>
                <Link href="/profile" className="bg-neutral-100 hover:bg-neutral-200 text-neutral-600 px-8 py-3.5 rounded-xl font-bold text-sm transition-colors">
                  Xem lịch hẹn của tôi
                </Link>
              </div>
            </section>
          )}

          {/* Navigation Controls */}
          {step <= 4 && (
            <div className="mt-12 pt-6 border-t border-neutral-100 flex justify-between items-center">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-600 px-6 py-3 rounded-xl font-bold text-sm transition-colors"
                >
                  Quay lại
                </button>
              ) : (
                <div />
              )}
              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-brand text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-md hover:bg-emerald-700 transition-colors"
                >
                  Tiếp theo
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitBooking}
                  className="bg-brand text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                  {submitting ? "Đang xử lý..." : "Xác nhận & Đăng ký"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
