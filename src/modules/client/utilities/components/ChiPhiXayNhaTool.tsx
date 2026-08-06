"use client";

import { useState } from "react";
import ToolShell from "./ToolShell";
import { GOI_XAY_DUNG, uocTinhChiPhi, KetQuaChiPhi } from "../lib/chiPhiXayNha";
import { dinhDangTien } from "../lib/laiSuat";

const ChiPhiXayNhaTool = () => {
  const [dienTich, setDienTich] = useState("");
  const [soTang, setSoTang] = useState("2");
  const [goiId, setGoiId] = useState(GOI_XAY_DUNG[1].id);
  const [coMong, setCoMong] = useState(true);
  const [coMai, setCoMai] = useState(true);
  const [coSanThuong, setCoSanThuong] = useState(false);
  const [ketQua, setKetQua] = useState<KetQuaChiPhi | null>(null);

  const goiDangChon = GOI_XAY_DUNG.find((goi) => goi.id === goiId) || GOI_XAY_DUNG[1];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dienTichSan = Number(dienTich);
    const tang = Number(soTang);
    if (dienTichSan <= 0 || tang <= 0) return;
    setKetQua(
      uocTinhChiPhi({
        dienTichSan,
        soTang: tang,
        coMong,
        coMai,
        coSanThuong,
        donGia: goiDangChon.donGia,
      }),
    );
  };

  return (
    <ToolShell
      nhan="Tiện ích"
      tieuDe="Chi phí xây nhà"
      moTa="Ước tính nhanh chi phí xây dựng theo diện tích, số tầng và gói hoàn thiện"
    >
      <div className="bg-white rounded-2xl shadow-lift border border-neutral-100 overflow-hidden">
        <div className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Diện tích 1 sàn (m²) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={dienTich}
                  onChange={(e) => setDienTich(e.target.value)}
                  required
                  min={10}
                  max={2000}
                  placeholder="VD: 80"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Số tầng <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={soTang}
                  onChange={(e) => setSoTang(e.target.value)}
                  required
                  min={1}
                  max={10}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Gói xây dựng</label>
                <select value={goiId} onChange={(e) => setGoiId(e.target.value)} className="admin-input">
                  {GOI_XAY_DUNG.map((goi) => (
                    <option key={goi.id} value={goi.id}>
                      {goi.ten} ({dinhDangTien(goi.donGia)} đ/m²)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {[
                { nhan: "Tính móng (+50% một sàn)", giaTri: coMong, doi: setCoMong },
                { nhan: "Tính mái (+50% một sàn)", giaTri: coMai, doi: setCoMai },
                { nhan: "Sân thượng (+30% một sàn)", giaTri: coSanThuong, doi: setCoSanThuong },
              ].map(({ nhan, giaTri, doi }) => (
                <label key={nhan} className="flex items-center gap-2 text-sm text-neutral-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giaTri}
                    onChange={(e) => doi(e.target.checked)}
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
              Ước tính chi phí
            </button>
          </form>

          {ketQua && (
            <div className="mt-8 rounded-xl bg-neutral-50 border border-neutral-100 p-5">
              <p className="text-sm text-neutral-500 mb-1">
                Diện tích sàn quy đổi:{" "}
                <b className="text-neutral-800">{ketQua.dienTichQuyDoi.toFixed(0)} m²</b> × gói{" "}
                <b className="text-neutral-800">{goiDangChon.ten}</b>
              </p>
              <p className="text-2xl md:text-3xl font-extrabold text-[#15803D] my-2">
                ≈ {dinhDangTien(ketQua.chiPhiDuKien)} đ
              </p>
              <p className="text-sm text-neutral-500">
                Khoảng dao động thực tế: {dinhDangTien(ketQua.khoangDuoi)} –{" "}
                {dinhDangTien(ketQua.khoangTren)} đ
              </p>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
};

export default ChiPhiXayNhaTool;
