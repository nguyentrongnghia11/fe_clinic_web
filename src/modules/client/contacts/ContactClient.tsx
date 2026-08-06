"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle,
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
} from "@phosphor-icons/react";
import { ContactService } from "./services/contact.service";

const OFFICES = [
  {
    name: "Sổ Đỏ Phú Nhuận",
    address: "25A Nguyễn Thị Huỳnh, Phường Phú Nhuận, Thành phố Hồ Chí Minh",
    mapQuery: "BẤT ĐỘNG SẢN SỔ ĐỎ, 25A Nguyễn Thị Huỳnh, Phú Nhuận, Hồ Chí Minh 72217",
    mapsUrl: "https://maps.app.goo.gl/Bm3cCVDDHhcvRDdF9",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.273096862427!2d106.6762049!3d10.796646299999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317529004bb9754d%3A0x7b87081d442c4b78!2zQuG6pFQgxJDhu5hORyBT4bqiTiBT4buUIMSQ4buO!5e1!3m2!1svi!2s!4v1785729939350!5m2!1svi!2s",
  },
  {
    name: "Sổ Đỏ Tân Phú",
    address: "219 Thạch Lam, Phường Phú Thạnh, Thành phố Hồ Chí Minh",
    mapQuery: "Sổ Đỏ Tân Phú, 219 Thạch Lam, Phường Phú Thạnh, Thành phố Hồ Chí Minh",
    mapsUrl: "https://maps.app.goo.gl/ddkTC1Lw2fZAcCUx9",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.4955941434155!2d106.62524470000001!3d10.7786867!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752d00194f55fb%3A0xcde32ab0f09b9542!2zQuG6pFQgxJDhu5hORyBT4bqiTiBT4buUIMSQ4buO!5e1!3m2!1svi!2s!4v1785729973984!5m2!1svi!2s",
  },
  { name: "Sổ Đỏ Bình Chánh", address: "176 Đường số 1, Phường Bình Tân, Thành phố Hồ Chí Minh" },
  {
    name: "Sổ Đỏ Phú Mỹ Hưng",
    address: "195 Đường số 9A, Khu dân cư Trung Sơn, Xã Bình Hưng, Thành phố Hồ Chí Minh",
    mapQuery: "Sổ Đỏ Phú Mỹ Hưng, 195 Đường số 9A, Khu dân cư Trung Sơn, Xã Bình Hưng, Thành phố Hồ Chí Minh",
    mapsUrl: "https://maps.app.goo.gl/4tNj8k7my9h1zBMc8",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3726.045610457884!2d106.6896995!3d10.7341629!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f97f02835d1%3A0xb5db239db1e2c603!2zQuG6pFQgxJDhu5hORyBT4bqiTiBT4buUIMSQ4buOIFBIw5ogTeG7uCBIxq9ORw!5e1!3m2!1svi!2s!4v1785730029662!5m2!1svi!2s",
  },
  {
    name: "Sổ Đỏ Bình Dương",
    address: "Ô 2 DC, 29B Đường D35, Khu phố 4, Phường An Phú, Thành phố Hồ Chí Minh",
    mapQuery: "Sổ Đỏ Bình Dương, Ô 2 DC, 29B Đường D35, Khu phố 4, Phường An Phú, Thành phố Hồ Chí Minh",
    mapsUrl: "https://maps.app.goo.gl/QYaYGuom2HQFo3Ar6",
  },
  {
    name: "Sổ Đỏ Thủ Đức",
    address: "660 Xa lộ Hà Nội (Song Hành), Phường Phước Long, Thành phố Hồ Chí Minh",
    mapQuery: "10.801992,106.7426478",
    mapsUrl: "https://maps.app.goo.gl/fdJd7DS7UxNYac7f8",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.2067995478683!2d106.7426478!3d10.801992!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752767f5f8fb39%3A0x63edf528a6ef0cdb!2zQuG6pFQgxJDhu5hORyBT4bqiTiBT4buUIMSQ4buOIFRI4bumIMSQ4buoQw!5e1!3m2!1svi!2s!4v1785730862851!5m2!1svi!2s",
  },
  {
    name: "Sổ Đỏ Đồng Nai",
    address: "148/9 Phan Trung, Phường Biên Hòa, Tỉnh Đồng Nai",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3723.2212062124577!2d106.84739617480777!3d10.960900889199328!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3174dc242befbfdb%3A0xe610f8ad8512967c!2zMTQ4LzkgUGhhbiBUcnVuZywgVGFtIEhp4buHcCwgxJDhu5NuZyBOYWkgNzYwMDAsIFZp4buHdCBOYW0!5e1!3m2!1svi!2s!4v1785730637857!5m2!1svi!2s",
  },
  {
    name: "Sổ Đỏ Hóc Môn",
    address: "8 Thới Tam Thôn 6, Xã Đông Thạnh, Thành phố Hồ Chí Minh",
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1015.8395507205695!2d106.62335538599504!3d10.877783815899738!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752a0126a6bb7b%3A0x521652f673e27f82!2zOCDEkMaw4budbmcgVGjhu5tpIFRhbSBUaMO0biA2LCDEkMO0bmcgVGjhuqFuaCwgSOG7kyBDaMOtIE1pbmgsIFZp4buHdCBOYW0!5e1!3m2!1svi!2s!4v1785730716434!5m2!1svi!2s",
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
        email: `${form.phone.replace(/\D/g, "") || `guest_${Date.now()}`}@moigioibatdongsansodo.com`,
        phone: form.phone,
        subject: "Yêu cầu tư vấn từ trang liên hệ",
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
    <main className="min-h-screen bg-cream-gradient text-neutral-800">
      <section className="container-luxury py-12 md:py-20">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <span className="text-xs font-bold uppercase text-[#c9a84c]">Hỗ trợ và tư vấn</span>
          <h1 className="mt-3 text-3xl font-bold uppercase leading-tight text-charcoal-900 sm:text-4xl md:text-5xl">
            Liên hệ <span className="text-[#c9a84c]">Bất động sản Sổ Đỏ</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-neutral-500">
            Đội ngũ chuyên viên sẵn sàng hỗ trợ nhu cầu mua bán, ký gửi và tư vấn bất động sản.
          </p>
        </div>

        <div className="grid items-stretch overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-soft-lg lg:grid-cols-2">
          <div className="p-5 sm:p-10 lg:p-12">
            <span className="text-xs font-bold uppercase text-[#c9a84c]">Liên hệ</span>
            <h2 className="mt-3 text-xl font-bold uppercase leading-tight text-charcoal-900 sm:whitespace-nowrap sm:text-2xl">
              Kết nối với <span className="text-[#c9a84c]">Bất động sản Sổ Đỏ</span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-neutral-500">
              Gửi yêu cầu qua biểu mẫu hoặc liên hệ trực tiếp với đội ngũ tư vấn của chúng tôi.
            </p>

            <div className="mt-9 border-t border-neutral-200 pt-7">
              <p className="mb-5 text-sm font-semibold text-charcoal-900">Thông tin liên hệ</p>
              <div className="space-y-6">
                <ContactLine icon={<Phone size={21} weight="fill" />} label="Điện thoại" value="0767.305.619" href="tel:0767305619" />
                <ContactLine icon={<EnvelopeSimple size={21} weight="fill" />} label="Email" value="contact@moigioibatdongsansodo.com" href="mailto:contact@moigioibatdongsansodo.com" />
                <ContactLine icon={<Clock size={21} weight="fill" />} label="Thời gian làm việc" value="Thứ 2 - Thứ 7, 08:00 - 17:30" />
              </div>
            </div>
          </div>

          <div className="bg-[#f8eedf] px-5 pb-24 pt-7 sm:p-10 lg:p-12">
            {submitted ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <CheckCircle size={52} weight="fill" className="text-[#15803D]" />
                <h2 className="mt-4 text-xl font-bold text-charcoal-900">Gửi yêu cầu thành công</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">Đội ngũ Sổ Đỏ sẽ liên hệ với bạn trong thời gian sớm nhất.</p>
                <button type="button" onClick={() => setSubmitted(false)} className="mt-6 rounded-lg bg-charcoal-900 px-5 py-3 text-sm font-bold text-white hover:bg-black">Gửi yêu cầu khác</button>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-charcoal-900">Nhận tư vấn miễn phí</h2>
                <p className="mt-2 text-sm text-neutral-500">Điền thông tin để chuyên viên liên hệ hỗ trợ.</p>
                <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                  <ContactInput label="Họ và tên" name="name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} placeholder="Nhập họ và tên" required />
                  <ContactInput label="Số điện thoại" name="phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} placeholder="0901 234 567" type="tel" required />
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-neutral-700">Nội dung cần tư vấn</span>
                    <textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} rows={5} required placeholder="Nhập nội dung yêu cầu" className="w-full resize-none rounded-lg border border-neutral-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[#c9a84c] focus:ring-2 focus:ring-[#c9a84c]/20" />
                  </label>
                  <button type="submit" disabled={sending} className="flex h-12 w-full items-center justify-center rounded-lg bg-charcoal-900 px-6 text-sm font-bold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60">
                    {sending ? "Đang gửi..." : "Gửi yêu cầu tư vấn"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-[#eadfce] bg-[#fffaf1] py-12 md:py-16">
        <div className="container-luxury">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-bold uppercase text-[#c9a84c]">Hệ thống Sổ Đỏ</span>
            <h2 className="mt-3 text-2xl font-bold uppercase leading-tight text-charcoal-900 sm:text-3xl md:text-4xl">
              Văn phòng <span className="text-[#c9a84c]">của chúng tôi</span>
            </h2>
            <p className="mt-3 text-base leading-7 text-neutral-500">Chọn văn phòng gần nhất để xem vị trí và nhận chỉ đường trực tiếp trên Google Maps.</p>
          </div>

          <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-soft-lg lg:grid lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,.85fr)]">
            <div className="relative min-h-[360px] bg-neutral-100 lg:min-h-[560px]">
              <iframe
                key={OFFICES[activeOffice].name}
                src={OFFICES[activeOffice].embedUrl || `https://www.google.com/maps?q=${encodeURIComponent(OFFICES[activeOffice].mapQuery || `${OFFICES[activeOffice].name}, ${OFFICES[activeOffice].address}`)}&output=embed`}
                title={`Bản đồ ${OFFICES[activeOffice].name}`}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-4 left-4 right-4 max-w-sm rounded-lg border border-white/70 bg-white/95 p-4 shadow-soft-lg backdrop-blur-md">
                <p className="text-sm font-bold text-charcoal-900">{OFFICES[activeOffice].name}</p>
                <p className="mt-1 text-xs leading-5 text-neutral-500">{OFFICES[activeOffice].address}</p>
                <a
                  href={OFFICES[activeOffice].mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${OFFICES[activeOffice].name}, ${OFFICES[activeOffice].address}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#15803D] hover:underline"
                >
                  Xem chỉ đường <ArrowUpRight size={14} weight="bold" />
                </a>
              </div>
            </div>

            <div className="border-t border-neutral-200 lg:border-l lg:border-t-0">
              <div className="border-b border-neutral-200 px-5 py-4">
                <p className="text-sm font-bold text-charcoal-900">Danh sách văn phòng</p>
                <p className="mt-1 text-xs text-neutral-400">{OFFICES.length} địa điểm</p>
              </div>
              <div className="max-h-[430px] divide-y divide-neutral-100 overflow-y-auto lg:max-h-[488px]">
                {OFFICES.map((office, index) => (
                  <button
                    key={office.name}
                    type="button"
                    onClick={() => setActiveOffice(index)}
                    className={`flex w-full items-start gap-3 px-5 py-4 text-left transition-colors ${
                      activeOffice === index ? "bg-[#fffaf1]" : "bg-white hover:bg-neutral-50"
                    }`}
                  >
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${activeOffice === index ? "bg-[#c9a84c] text-white" : "bg-neutral-100 text-neutral-400"}`}>
                      <MapPin size={17} weight="fill" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold leading-5 text-charcoal-900">{office.name}</span>
                      <span className="mt-1 block text-xs leading-5 text-neutral-500">{office.address}</span>
                    </span>
                    <ArrowUpRight className={`mt-1 shrink-0 ${activeOffice === index ? "text-[#15803D]" : "text-neutral-300"}`} size={15} weight="bold" />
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
  <div className="flex items-start gap-4">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#c9a84c]">{icon}</span>
    <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-neutral-400">{label}</p>{href ? <a href={href} className="mt-1 block break-all text-sm font-bold text-charcoal-900 hover:text-[#15803D]">{value}</a> : <p className="mt-1 text-sm font-bold text-charcoal-900">{value}</p>}</div>
  </div>
);

const ContactInput = ({ label, name, value, onChange, placeholder, type = "text", required = false }: { label: string; name: string; value: string; onChange: (value: string) => void; placeholder: string; type?: string; required?: boolean }) => (
  <label className="block"><span className="mb-1.5 block text-xs font-semibold text-neutral-700">{label}</span><input name={name} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} className="h-11 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm outline-none transition focus:border-[#c9a84c] focus:ring-2 focus:ring-[#c9a84c]/20" /></label>
);

export default ContactClient;
