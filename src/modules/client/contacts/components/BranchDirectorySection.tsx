"use client";

import { useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useNavigationQuery } from "@/modules/client/directory/hooks/useDirectory";

export const BranchDirectorySection = () => {
  const [activeOffice, setActiveOffice] = useState(0);
  const { data, isLoading, refetch } = useNavigationQuery();
  const branches = (data?.branches ?? []).filter(branch => branch.isActive !== false).map(branch => ({
    name: branch.name, address: branch.address || "Địa chỉ đang cập nhật", mapQuery: branch.address || "",
    embedUrl: branch.address ? "https://www.google.com/maps?q=" + encodeURIComponent(branch.address) + "&output=embed" : undefined,
    mapsUrl: branch.address ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(branch.address) : undefined,
  }));
  if (!branches.length) return <section className="container-luxury py-12"><h2 className="text-xl font-bold text-slate-900">Hệ thống cơ sở VitaCare</h2><p className="mt-3 text-sm text-slate-600" role="status">{isLoading ? "Đang tải thông tin cơ sở…" : "Chưa tải được thông tin cơ sở."}</p>{!isLoading && <button type="button" onClick={() => void refetch()} className="mt-2 min-h-11 text-sm font-semibold text-emerald-700 underline">Thử lại</button>}</section>;
  const activeIndex = Math.min(activeOffice, branches.length - 1);
  const selectedOffice = branches[activeIndex];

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
            {selectedOffice.embedUrl ? <iframe
              key={selectedOffice.name}
              src={
                selectedOffice.embedUrl ||
                `https://www.google.com/maps?q=${encodeURIComponent(
                  selectedOffice.mapQuery ||
                    `${selectedOffice.name}, ${selectedOffice.address}`
                )}&output=embed`
              }
              title={`Bản đồ ${selectedOffice.name}`}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            /> : <p className="p-6 text-sm text-slate-600">Vị trí bản đồ đang được cập nhật.</p>}
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 max-w-sm rounded-xl border border-white/80 bg-white/95 p-3.5 sm:p-4 shadow-lg backdrop-blur-md">
              <p className="text-xs sm:text-sm font-bold text-slate-900">{selectedOffice.name}</p>
              <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-slate-500">{selectedOffice.address}</p>
              {selectedOffice.mapsUrl && <a
                href={
                  selectedOffice.mapsUrl ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${selectedOffice.name}, ${selectedOffice.address}`
                  )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                <span>Chỉ đường trên Google Maps</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>}
            </div>
          </div>

          <div className="border-t border-slate-200 lg:border-l lg:border-t-0">
            <div className="border-b border-slate-100 px-5 py-4">
              <p className="text-xs sm:text-sm font-bold text-slate-900">Danh sách các cơ sở</p>
              <p className="mt-0.5 text-xs text-slate-400">{branches.length} cơ sở đang hoạt động</p>
            </div>
            <div className="max-h-[360px] sm:max-h-[440px] divide-y divide-slate-100 overflow-y-auto">
              {branches.map((office, index) => (
                <button
                  key={office.name}
                  type="button"
                  onClick={() => setActiveOffice(index)}
                  className={`flex w-full items-start gap-3 px-4 sm:px-5 py-3.5 text-left transition-colors cursor-pointer ${
                    activeIndex === index ? "bg-emerald-50/70" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      activeIndex === index ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs sm:text-sm font-bold leading-snug text-slate-900">{office.name}</span>
                    <span className="mt-1 block text-[11px] sm:text-xs leading-relaxed text-slate-500 line-clamp-2">{office.address}</span>
                  </span>
                  <ArrowUpRight className={`mt-1 shrink-0 w-3.5 h-3.5 ${activeIndex === index ? "text-emerald-700" : "text-slate-300"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
