"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  HouseLine,
  Info,
  WarningCircle,
} from "@phosphor-icons/react";
import ToolShell from "./ToolShell";
import { xemTuoiXayNha, goiYNamDep, KetQuaXemTuoi } from "../lib/tuoiXayNha";

const NAM_HIEN_TAI = new Date().getFullYear();
const STORAGE_KEY = "tien-ich-xem-tuoi";

const DongKetQua = ({ nhan, pham, moTa }: { nhan: string; pham: boolean; moTa: string }) => (
  <div className="flex min-h-24 items-start gap-3 border-b border-neutral-100 py-4 last:border-0">
    <span className={`mt-0.5 shrink-0 ${pham ? "text-amber-600" : "text-emerald-600"}`}>
      {pham ? <WarningCircle size={22} weight="fill" /> : <CheckCircle size={22} weight="fill" />}
    </span>
    <div className="min-w-0">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <p className="text-sm font-bold text-charcoal-800">{nhan}</p>
        <span
          className={`text-xs font-semibold ${pham ? "text-amber-700" : "text-emerald-700"}`}
        >
          {pham ? "Cần lưu ý" : "Không phạm"}
        </span>
      </div>
      <p className="text-sm leading-6 text-neutral-500">{moTa}</p>
    </div>
  </div>
);

const XemTuoiXayNhaTool = () => {
  const [namSinh, setNamSinh] = useState("");
  const [namXay, setNamXay] = useState(String(NAM_HIEN_TAI));
  const [ketQua, setKetQua] = useState<KetQuaXemTuoi | null>(null);
  const [namDep, setNamDep] = useState<number[]>([]);

  // Khôi phục kết quả đã tra trong phiên làm việc (chỉ lưu sessionStorage, không lưu server)
  useEffect(() => {
    try {
      const daLuu = sessionStorage.getItem(STORAGE_KEY);
      if (!daLuu) return;
      const du = JSON.parse(daLuu);
      setNamSinh(du.namSinh || "");
      setNamXay(du.namXay || String(NAM_HIEN_TAI));
      setKetQua(du.ketQua || null);
      setNamDep(du.namDep || []);
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sinh = Number(namSinh);
    const xay = Number(namXay);
    if (sinh < 1920 || sinh > NAM_HIEN_TAI - 17 || xay < sinh) return;
    const ketQuaMoi = xemTuoiXayNha(sinh, xay);
    const namDepMoi = goiYNamDep(sinh, NAM_HIEN_TAI, 10);
    setKetQua(ketQuaMoi);
    setNamDep(namDepMoi);
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ namSinh, namXay, ketQua: ketQuaMoi, namDep: namDepMoi }),
    );
  };

  return (
    <ToolShell
      nhan="Tiện ích"
      tieuDe="Xem tuổi"
      tieuDeNhan="xây nhà"
      moTa="Kiểm tra Kim Lâu, Hoang Ốc, Tam Tai theo năm sinh gia chủ và năm dự kiến khởi công"
      variant="warm"
      wide
    >
      <div className="grid overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-soft-lg lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="border-b border-neutral-200 bg-[#fffaf1] p-6 md:p-8 lg:border-b-0 lg:border-r">
          <div className="mb-7 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#e8a84e] text-white">
              <HouseLine size={24} weight="fill" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-charcoal-800">Thông tin gia chủ</h2>
              <p className="text-xs text-neutral-500">Nhập năm theo dương lịch</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-neutral-700">
                Năm sinh gia chủ (dương lịch) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CalendarBlank className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={19} />
                <input
                  type="number"
                  value={namSinh}
                  onChange={(e) => setNamSinh(e.target.value)}
                  required
                  min={1920}
                  max={NAM_HIEN_TAI - 17}
                  placeholder="Ví dụ: 1985"
                  className="luxury-input h-12 pl-11"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-neutral-700">
                Năm dự kiến xây <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CalendarBlank className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={19} />
                <input
                  type="number"
                  value={namXay}
                  onChange={(e) => setNamXay(e.target.value)}
                  required
                  min={NAM_HIEN_TAI}
                  max={NAM_HIEN_TAI + 20}
                  className="luxury-input h-12 pl-11"
                />
              </div>
            </div>
            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-charcoal-900 px-6 text-sm font-bold text-white transition-colors hover:bg-black"
            >
              Xem kết quả
              <ArrowRight size={18} weight="bold" />
            </button>
          </form>
          <div className="mt-6 flex gap-2 border-t border-[#eadfce] pt-5 text-xs leading-5 text-neutral-500">
            <Info className="mt-0.5 shrink-0 text-[#a87c38]" size={16} />
            <p>Kết quả được tính theo tuổi mụ và quan niệm dân gian Việt Nam.</p>
          </div>
        </div>

        <div className="min-h-[460px] p-6 md:p-8 lg:p-10">
          {!ketQua ? (
            <div className="flex h-full min-h-[340px] flex-col items-center justify-center text-center">
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-cream-100 text-[#c9a84c]">
                <HouseLine size={30} weight="duotone" />
              </span>
              <h2 className="text-xl font-bold text-charcoal-800">Kết quả xem tuổi</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
                Điền năm sinh và năm dự kiến khởi công để xem ba tiêu chí quan trọng khi xây nhà.
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-6 flex flex-col gap-3 border-b border-neutral-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase text-neutral-400">Kết quả năm {namXay}</p>
                  <h2 className="text-xl font-extrabold text-charcoal-800 md:text-2xl">
                    {ketQua.canChiNamSinh}, {ketQua.tuoiMu} tuổi mụ
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500">Năm dự kiến: {ketQua.canChiNamXay}</p>
                </div>
                <span
                  className={`w-fit rounded-md px-3 py-2 text-sm font-bold ${
                    ketQua.tot
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {ketQua.tot ? "Phù hợp xây nhà" : "Nên cân nhắc"}
                </span>
              </div>

              <div className="grid md:grid-cols-3 md:gap-5">
                <DongKetQua nhan="Kim Lâu" pham={ketQua.kimLau.pham} moTa={ketQua.kimLau.moTa} />
                <DongKetQua nhan="Hoang Ốc" pham={ketQua.hoangOc.pham} moTa={ketQua.hoangOc.moTa} />
                <DongKetQua nhan="Tam Tai" pham={ketQua.tamTai.pham} moTa={ketQua.tamTai.moTa} />
              </div>

              <div
                className={`mt-5 border-l-4 px-4 py-3 text-sm leading-6 ${
                  ketQua.tot
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                    : "border-amber-500 bg-amber-50 text-amber-800"
                }`}
              >
                {ketQua.tot
                  ? "Tuổi phù hợp theo cả ba tiêu chí, gia chủ có thể tham khảo để tiến hành xây nhà."
                  : "Năm này chưa phù hợp theo cả ba tiêu chí. Gia chủ có thể cân nhắc mượn tuổi hoặc chọn năm khác."}
              </div>

              {namDep.length > 0 && (
                <div className="mt-7">
                  <p className="mb-3 text-sm font-bold text-charcoal-800">
                    Năm phù hợp trong 10 năm tới
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {namDep.map((nam) => (
                      <span
                        key={nam}
                        className="rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-sm font-bold text-[#15803D]"
                      >
                        {nam}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-7 border-t border-neutral-100 pt-5 text-xs leading-5 text-neutral-400">
                Kết quả mang tính tham khảo theo cách tính Kim Lâu, Hoang Ốc và Tam Tai trong dân
                gian Việt Nam. Dữ liệu chỉ được lưu trong phiên truy cập trên trình duyệt.
              </p>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
};

export default XemTuoiXayNhaTool;
