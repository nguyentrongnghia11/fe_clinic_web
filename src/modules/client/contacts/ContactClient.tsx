"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Building2,
  Send,
  Loader2,
} from "lucide-react";
import { ContactService } from "./services/contact.service";

const CLINIC_BRANCHES = [
  {
    name: "VitaCare Chi nhánh Quận 1 (Trụ sở chính)",
    address: "Số 25A Nguyễn Thị Huỳnh, Phường 8, Quận Phú Nhuận, TP. Hồ Chí Minh",
    mapQuery: "Phòng khám Đa khoa VitaCare, 25A Nguyễn Thị Huỳnh, Phú Nhuận, Hồ Chí Minh",
    mapsUrl: "https://maps.google.com/?q=25A+Nguyễn+Thị+Huỳnh+Phú+Nhuận+Hồ+Chí+Minh",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.273096862427!2d106.6762049!3d10.796646299999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317529004bb9754d%3A0x7b87081d442c4b78!2zVml0YUNhcmUgQ2xpbmlj!5e0!3m2!1svi!2s",
  },
  {
    name: "VitaCare Chi nhánh Tân Bình",
    address: "219 Thạch Lam, Phường Phú Thạnh, Quận Tân Phú, TP. Hồ Chí Minh",
    mapQuery: "VitaCare Clinic Tân Phú, 219 Thạch Lam, Phú Thạnh, Tân Phú, Hồ Chí Minh",
    mapsUrl: "https://maps.google.com/?q=219+Thạch+Lam+Tân+Phú+Hồ+Chí+Minh",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.4955941434155!2d106.62524470000001!3d10.7786867!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752d00194f55fb%3A0xcde32ab0f09b9542!2zVml0YUNhcmUgQ2xpbmlj!5e0!3m2!1svi!2s",
  },
  {
    name: "VitaCare Chi nhánh Cầu Giấy (Hà Nội)",
    address: "Tòa nhà VitaCare, 168 Trần Duy Hưng, Phường Trung Hòa, Cầu Giấy, Hà Nội",
    mapQuery: "VitaCare Clinic Cầu Giấy, 168 Trần Duy Hưng, Hà Nội",
    mapsUrl: "https://maps.google.com/?q=168+Trần+Duy+Hưng+Cầu+Giấy+Hà+Nội",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3724.6293902347184!2d105.7954157!3d21.0075024!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135aca6981f4a43%3A0xd6891eb270a6c6e7!2zVml0YUNhcmUgQ2xpbmljIEjDoCBO4buZaQ!5e0!3m2!1svi!2s",
  },
  {
    name: "VitaCare Chi nhánh Hải Châu (Đà Nẵng)",
    address: "88 Nguyễn Tri Phương, Phường Chính Gián, Quận Thanh Khê, TP. Đà Nẵng",
    mapQuery: "VitaCare Clinic Đà Nẵng, 88 Nguyễn Tri Phương, Đà Nẵng",
    mapsUrl: "https://maps.google.com/?q=88+Nguyễn+Tri+Phương+Đà+Nẵng",
  },
];

const ContactClient = () => {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeOffice, setActiveOffice] = useState(0);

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
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <section className="container-luxury py-10 sm:py-16 md:py-20">
        <div className="mx-auto mb-10 max-w-3xl text-center px-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Hỗ trợ y tế & Đặt hẹn</span>
          <h1 className="mt-2 text-2xl sm:text-4xl md:text-5xl font-extrabold uppercase leading-tight text-slate-900">
            Liên hệ <span className="text-emerald-700">Phòng khám VitaCare</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-xs sm:text-base leading-relaxed text-slate-500">
            Đội ngũ tư vấn viên y tế và bác sĩ VitaCare luôn sẵn sàng lắng nghe, tư vấn dịch vụ và giải đáp mọi thắc mắc của bạn 24/7.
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
                Gửi yêu cầu qua biểu mẫu hoặc liên hệ trực tiếp với các kênh hotline để được tiếp đón ưu tiên tại cơ sở gần nhất.
              </p>

              <div className="mt-8 border-t border-slate-100 pt-6">
                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">Kênh liên hệ trực tiếp</p>
                <div className="space-y-4">
                  <ContactLine icon={<Phone className="w-5 h-5 text-emerald-700" />} label="Hotline cấp cứu & Đặt lịch" value="1900 6868 · 028 7300 6868" href="tel:19006868" />
                  <ContactLine icon={<Mail className="w-5 h-5 text-emerald-700" />} label="Email hỗ trợ người bệnh" value="cskh@vitacare.vn" href="mailto:cskh@vitacare.vn" />
                  <ContactLine icon={<Clock className="w-5 h-5 text-emerald-700" />} label="Giờ tiếp nhận khám bệnh" value="Thứ 2 - Chủ Nhật: 07:30 - 20:30 (Khám cả ngoài giờ)" />
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <p className="text-xs text-emerald-900 leading-relaxed">
                <strong>Đặt hẹn nhanh:</strong> Để chọn chính xác Bác sĩ và Khung giờ, quý khách có thể sử dụng chức năng <a href="/dat-lich" className="font-bold underline text-emerald-800">Đặt lịch trực tuyến</a> trong 30 giây.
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

      {/* Map & Branch Directory */}
      <section className="border-t border-slate-200 bg-white py-12 md:py-16">
        <div className="container-luxury">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Mạng lưới phòng khám</span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold uppercase text-slate-900">
              Hệ thống cơ sở <span className="text-emerald-700">VitaCare Clinic</span>
            </h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-500">
              Chọn chi nhánh gần bạn nhất để xem bản đồ chỉ đường và thông tin tiện ích.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:grid lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,.85fr)]">
            <div className="relative min-h-[300px] sm:min-h-[400px] bg-slate-100 lg:min-h-[500px]">
              <iframe
                key={CLINIC_BRANCHES[activeOffice].name}
                src={CLINIC_BRANCHES[activeOffice].embedUrl || `https://www.google.com/maps?q=${encodeURIComponent(CLINIC_BRANCHES[activeOffice].mapQuery || `${CLINIC_BRANCHES[activeOffice].name}, ${CLINIC_BRANCHES[activeOffice].address}`)}&output=embed`}
                title={`Bản đồ ${CLINIC_BRANCHES[activeOffice].name}`}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 max-w-sm rounded-xl border border-white/80 bg-white/95 p-3.5 sm:p-4 shadow-lg backdrop-blur-md">
                <p className="text-xs sm:text-sm font-bold text-slate-900">{CLINIC_BRANCHES[activeOffice].name}</p>
                <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-slate-500">{CLINIC_BRANCHES[activeOffice].address}</p>
                <a
                  href={CLINIC_BRANCHES[activeOffice].mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${CLINIC_BRANCHES[activeOffice].name}, ${CLINIC_BRANCHES[activeOffice].address}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  <span>Chỉ đường trên Google Maps</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="border-t border-slate-200 lg:border-l lg:border-t-0">
              <div className="border-b border-slate-100 px-5 py-4">
                <p className="text-xs sm:text-sm font-bold text-slate-900">Danh sách các cơ sở</p>
                <p className="mt-0.5 text-xs text-slate-400">{CLINIC_BRANCHES.length} chi nhánh toàn quốc</p>
              </div>
              <div className="max-h-[360px] sm:max-h-[440px] divide-y divide-slate-100 overflow-y-auto">
                {CLINIC_BRANCHES.map((office, index) => (
                  <button
                    key={office.name}
                    type="button"
                    onClick={() => setActiveOffice(index)}
                    className={`flex w-full items-start gap-3 px-4 sm:px-5 py-3.5 text-left transition-colors cursor-pointer ${
                      activeOffice === index ? "bg-emerald-50/70" : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${activeOffice === index ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-400"}`}>
                      <MapPin className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs sm:text-sm font-bold leading-snug text-slate-900">{office.name}</span>
                      <span className="mt-1 block text-[11px] sm:text-xs leading-relaxed text-slate-500 line-clamp-2">{office.address}</span>
                    </span>
                    <ArrowUpRight className={`mt-1 shrink-0 w-3.5 h-3.5 ${activeOffice === index ? "text-emerald-700" : "text-slate-300"}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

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

export default ContactClient;
