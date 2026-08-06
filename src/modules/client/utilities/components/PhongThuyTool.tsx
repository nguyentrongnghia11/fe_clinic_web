"use client";

import { useEffect, useState } from "react";
import ToolShell from "./ToolShell";
import { traCuuCungPhi, CungPhi, GioiTinh } from "../lib/phongThuy";

const NAM_HIEN_TAI = new Date().getFullYear();
const STORAGE_KEY = "tien-ich-phong-thuy";

const PhongThuyTool = () => {
  const [namSinh, setNamSinh] = useState("");
  const [gioiTinh, setGioiTinh] = useState<GioiTinh>("nam");
  const [ketQua, setKetQua] = useState<CungPhi | null>(null);

  // Khôi phục kết quả trong phiên làm việc (chỉ lưu sessionStorage, không lưu server)
  useEffect(() => {
    try {
      const daLuu = sessionStorage.getItem(STORAGE_KEY);
      if (!daLuu) return;
      const du = JSON.parse(daLuu);
      setNamSinh(du.namSinh || "");
      setGioiTinh(du.gioiTinh === "nu" ? "nu" : "nam");
      setKetQua(du.ketQua || null);
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sinh = Number(namSinh);
    if (sinh < 1920 || sinh > NAM_HIEN_TAI) return;
    const ketQuaMoi = traCuuCungPhi(sinh, gioiTinh);
    setKetQua(ketQuaMoi);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ namSinh, gioiTinh, ketQua: ketQuaMoi }));
  };

  return (
    <ToolShell
      nhan="Tiện ích"
      tieuDe="Tư vấn phong thuỷ"
      moTa="Tra cứu cung mệnh, hướng nhà hợp và màu sắc theo năm sinh"
    >
      <div className="bg-white rounded-2xl shadow-lift border border-neutral-100 overflow-hidden">
        <div className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Năm sinh (dương lịch) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={namSinh}
                onChange={(e) => setNamSinh(e.target.value)}
                required
                min={1920}
                max={NAM_HIEN_TAI}
                placeholder="VD: 1990"
                className="admin-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Giới tính</label>
              <select
                value={gioiTinh}
                onChange={(e) => setGioiTinh(e.target.value as GioiTinh)}
                className="admin-input"
              >
                <option value="nam">Nam</option>
                <option value="nu">Nữ</option>
              </select>
            </div>
            <button
              type="submit"
              className="h-[42px] px-6 bg-[#15803D] hover:opacity-90 text-white text-sm font-bold rounded-xl transition-opacity"
            >
              Tra cứu
            </button>
          </form>

          {ketQua && (
            <div className="mt-8 space-y-5">
              <div className="rounded-xl bg-green-50 px-4 py-3">
                <p className="text-sm text-neutral-600">
                  Cung mệnh: <b className="text-[#15803D] text-base">{ketQua.cung}</b> ({ketQua.nhom})
                  — Ngũ hành: <b className="text-[#15803D]">{ketQua.nguHanh}</b>
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-neutral-800 mb-2">Hướng nhà tốt</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {ketQua.huongTot.map((huong) => (
                    <div key={huong.ten} className="rounded-xl border border-green-100 bg-green-50/60 px-3 py-2">
                      <p className="text-sm font-bold text-green-700">
                        {huong.huong} <span className="font-medium">({huong.ten})</span>
                      </p>
                      <p className="text-xs text-neutral-500">{huong.yNghia}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-neutral-800 mb-2">Hướng nên tránh</p>
                <div className="flex flex-wrap gap-2">
                  {ketQua.huongXau.map((huong) => (
                    <span key={huong} className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-sm font-semibold">
                      {huong}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-neutral-800 mb-2">Màu sắc hợp mệnh</p>
                  <p className="text-sm text-neutral-600">{ketQua.mauHop.join(", ")}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-800 mb-2">Màu sắc nên tránh</p>
                  <p className="text-sm text-neutral-600">{ketQua.mauKy.join(", ")}</p>
                </div>
              </div>

              <p className="text-xs text-neutral-400">
                * Tính theo năm dương lịch. Nếu sinh vào tháng 1-2 (trước Tết âm lịch), vui lòng nhập năm trước đó.
              </p>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Nguồn tham khảo: cung phi bát trạch theo Bát trạch minh cảnh; màu sắc theo ngũ
                hành tương sinh. Kết quả chỉ lưu tạm trên trình duyệt trong phiên truy cập,
                không lưu vào hệ thống.
              </p>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
};

export default PhongThuyTool;
