"use client";

import { useState } from "react";
import ToolShell from "./ToolShell";
import { tinhGocDeu, tinhNienKim, dinhDangTien, KetQuaLaiSuat } from "../lib/laiSuat";

type PhuongThuc = "goc-deu" | "nien-kim";

const TinhLaiSuatTool = () => {
  const [tienVay, setTienVay] = useState("");
  const [laiNam, setLaiNam] = useState("9");
  const [soThang, setSoThang] = useState("240");
  const [phuongThuc, setPhuongThuc] = useState<PhuongThuc>("goc-deu");
  const [ketQua, setKetQua] = useState<KetQuaLaiSuat | null>(null);
  const [hienLich, setHienLich] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const von = Number(tienVay.replace(/[^\d]/g, ""));
    const lai = Number(laiNam);
    const thang = Number(soThang);
    if (von <= 0 || lai < 0 || thang <= 0) return;
    setKetQua(phuongThuc === "goc-deu" ? tinhGocDeu(von, lai, thang) : tinhNienKim(von, lai, thang));
    setHienLich(false);
  };

  return (
    <ToolShell
      nhan="Tiện ích"
      tieuDe="Tính lãi suất vay"
      moTa="Tính số tiền trả hàng tháng theo dư nợ giảm dần hoặc trả đều (niên kim)"
    >
      <div className="bg-white rounded-2xl shadow-lift border border-neutral-100 overflow-hidden">
        <div className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Số tiền vay (đ) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={tienVay}
                  onChange={(e) => setTienVay(e.target.value)}
                  required
                  placeholder="VD: 1000000000"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Lãi suất (%/năm) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={laiNam}
                  onChange={(e) => setLaiNam(e.target.value)}
                  required
                  min={0}
                  max={30}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Thời hạn vay (tháng) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={soThang}
                  onChange={(e) => setSoThang(e.target.value)}
                  required
                  min={1}
                  max={480}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              {[
                { id: "goc-deu" as PhuongThuc, nhan: "Dư nợ giảm dần (gốc chia đều)" },
                { id: "nien-kim" as PhuongThuc, nhan: "Trả đều hàng tháng (niên kim)" },
              ].map(({ id, nhan }) => (
                <label key={id} className="flex items-center gap-2 text-sm text-neutral-600 cursor-pointer">
                  <input
                    type="radio"
                    name="phuongThuc"
                    checked={phuongThuc === id}
                    onChange={() => setPhuongThuc(id)}
                    className="w-4 h-4 accent-[#15803D]"
                  />
                  {nhan}
                </label>
              ))}
            </div>

            <button
              type="submit"
              className="px-8 py-2.5 bg-[#15803D] hover:opacity-90 text-white text-sm font-bold rounded-xl transition-opacity"
            >
              Tính toán
            </button>
          </form>

          {ketQua && (
            <div className="mt-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl bg-neutral-50 border border-neutral-100 p-4">
                  <p className="text-xs text-neutral-500 mb-1">
                    {ketQua.traHangKy ? "Trả hàng tháng" : "Trả tháng đầu (giảm dần)"}
                  </p>
                  <p className="text-lg font-extrabold text-[#15803D]">
                    {dinhDangTien(ketQua.traKyDau)} đ
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-50 border border-neutral-100 p-4">
                  <p className="text-xs text-neutral-500 mb-1">Tổng lãi phải trả</p>
                  <p className="text-lg font-extrabold text-amber-600">
                    {dinhDangTien(ketQua.tongLai)} đ
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-50 border border-neutral-100 p-4">
                  <p className="text-xs text-neutral-500 mb-1">Tổng gốc + lãi</p>
                  <p className="text-lg font-extrabold text-neutral-800">
                    {dinhDangTien(ketQua.tongTra)} đ
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setHienLich(!hienLich)}
                className="mt-4 text-sm font-semibold text-[#15803D] hover:underline"
              >
                {hienLich ? "Ẩn lịch trả nợ" : "Xem lịch trả nợ 12 tháng đầu"}
              </button>

              {hienLich && (
                <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-neutral-400 uppercase tracking-wider bg-neutral-50">
                        <th className="px-3 py-2 font-semibold">Kỳ</th>
                        <th className="px-3 py-2 font-semibold">Gốc</th>
                        <th className="px-3 py-2 font-semibold">Lãi</th>
                        <th className="px-3 py-2 font-semibold">Tổng trả</th>
                        <th className="px-3 py-2 font-semibold">Dư nợ còn lại</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ketQua.lich.slice(0, 12).map((ky) => (
                        <tr key={ky.ky} className="border-t border-neutral-50">
                          <td className="px-3 py-2 text-neutral-500">{ky.ky}</td>
                          <td className="px-3 py-2">{dinhDangTien(ky.tienGoc)}</td>
                          <td className="px-3 py-2">{dinhDangTien(ky.tienLai)}</td>
                          <td className="px-3 py-2 font-semibold">{dinhDangTien(ky.tongTra)}</td>
                          <td className="px-3 py-2 text-neutral-500">{dinhDangTien(ky.duNoConLai)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
};

export default TinhLaiSuatTool;
