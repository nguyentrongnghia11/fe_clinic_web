"use client";

import { useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";

export const CLINIC_BRANCHES = [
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

export const BranchDirectorySection = () => {
  const [activeOffice, setActiveOffice] = useState(0);

  return (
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
              src={
                CLINIC_BRANCHES[activeOffice].embedUrl ||
                `https://www.google.com/maps?q=${encodeURIComponent(
                  CLINIC_BRANCHES[activeOffice].mapQuery ||
                    `${CLINIC_BRANCHES[activeOffice].name}, ${CLINIC_BRANCHES[activeOffice].address}`
                )}&output=embed`
              }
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
                href={
                  CLINIC_BRANCHES[activeOffice].mapsUrl ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${CLINIC_BRANCHES[activeOffice].name}, ${CLINIC_BRANCHES[activeOffice].address}`
                  )}`
                }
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
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      activeOffice === index ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-400"
                    }`}
                  >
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
  );
};
