"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Send,
  Loader2,
} from "lucide-react";
import { ContactService } from "../services/contact.service";
import { useClinicContact } from "@/modules/client/common/hooks/useClinicContact";

const ContactLine = ({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) => (
  <div className="flex items-start gap-3">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">{icon}</span>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
      {href ? (
        <a href={href} className="mt-0.5 block break-all text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-700">
          {value}
        </a>
      ) : (
        <p className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900">{value}</p>
      )}
    </div>
  </div>
);

const ContactInput = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
    <input
      name={name}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      required={required}
      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs sm:text-sm outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
    />
  </label>
);

export const ContactFormSection = () => {
  const { branch, phone, email, phoneHref, emailHref } = useClinicContact();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    try {
      await ContactService.submit({
        fullName: form.name,
        email: `${form.phone.replace(/\D/g, "") || `patient_${Date.now()}`}@vitacare.vn`,
        phone: form.phone,
        subject: "Yêu cầu tư vấn sức khỏe từ website",
        message: form.message,
      });
      setSubmitted(true);
      setForm({ name: "", phone: "", message: "" });
    } catch {
      alert("Gửi liên hệ thất bại. Vui lòng thử lại sau.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="container-luxury py-10 sm:py-16 md:py-20">
      <div className="mx-auto mb-10 max-w-3xl text-center px-2">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Hỗ trợ y tế & Đặt hẹn</span>
        <h1 className="mt-2 text-2xl sm:text-4xl md:text-5xl font-extrabold uppercase leading-tight text-slate-900">
          Liên hệ <span className="text-emerald-700">Phòng khám VitaCare</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-xs sm:text-base leading-relaxed text-slate-500">
          Gửi câu hỏi về dịch vụ, lịch khám hoặc liên hệ trực tiếp với cơ sở VitaCare.
        </p>
      </div>

      <div className="grid items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:grid-cols-2">
        <div className="p-5 sm:p-8 lg:p-12 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Tổng đài tiếp nhận</span>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold uppercase text-slate-900">
              Kết nối với <span className="text-emerald-700">VitaCare Clinic</span>
            </h2>
            <p className="mt-3 max-w-lg text-xs sm:text-sm leading-relaxed text-slate-600">
              Gửi yêu cầu qua biểu mẫu hoặc liên hệ với cơ sở để được hướng dẫn đặt khám.
            </p>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">Kênh liên hệ trực tiếp</p>
              <div className="space-y-4">
                <ContactLine icon={<Phone className="w-5 h-5 text-emerald-700" />} label={branch?.name || "Liên hệ cơ sở"} value={phone || "Đang cập nhật số điện thoại"} href={phoneHref} />
                <ContactLine icon={<Mail className="w-5 h-5 text-emerald-700" />} label="Email hỗ trợ người bệnh" value={email || "Đang cập nhật email hỗ trợ"} href={emailHref} />
                <ContactLine icon={<Clock className="w-5 h-5 text-emerald-700" />} label="Giờ tiếp nhận khám bệnh" value={branch?.operatingHours || (branch?.openTime && branch.closeTime ? branch.openTime + " - " + branch.closeTime : "Liên hệ cơ sở để biết giờ tiếp nhận")} />
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <p className="text-xs text-emerald-900 leading-relaxed">
              <strong>Đặt hẹn nhanh:</strong> Để chọn chính xác Bác sĩ và Khung giờ, quý khách có thể sử dụng chức năng <a href="/dat-lich" className="font-bold underline text-emerald-800">Đặt lịch trực tuyến</a> để xem thời gian còn trống.
            </p>
          </div>
        </div>

        <div className="bg-emerald-50/40 p-5 sm:p-8 lg:p-12 border-t lg:border-t-0 lg:border-l border-slate-200">
          {submitted ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-4 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Gửi thông tin thành công</h2>
              <p className="mt-2 max-w-sm text-xs sm:text-sm leading-relaxed text-slate-600">
                Đội ngũ điều phối viên y tế VitaCare sẽ liên hệ với quý khách trong vòng 15–30 phút.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 rounded-lg bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-800 transition cursor-pointer shadow-xs"
              >
                Gửi yêu cầu khác
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">Nhận tư vấn sức khỏe miễn phí</h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">Điền thông tin để điều dưỡng viên liên hệ hỗ trợ.</p>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <ContactInput label="Họ và tên người bệnh *" name="name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} placeholder="Nhập họ và tên" required />
                <ContactInput label="Số điện thoại liên hệ *" name="phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} placeholder="Ví dụ: 0912 345 678" type="tel" required />
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">Mô tả triệu chứng hoặc dịch vụ quan tâm *</span>
                  <textarea
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    rows={4}
                    required
                    placeholder="Ví dụ: Cần tư vấn gói tầm soát sức khỏe tổng quát hoặc đặt khám chuyên khoa Tai Mũi Họng..."
                    className="w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-xs sm:text-sm outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                </label>
                <button
                  type="submit"
                  disabled={sending}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-6 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-xs"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang gửi thông tin...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Gửi yêu cầu tư vấn ngay</span>
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
