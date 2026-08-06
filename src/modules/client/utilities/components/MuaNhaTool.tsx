"use client";

import { useEffect, useState } from "react";
import {
  CurrencyCircleDollar,
  Percent,
  Info,
  CalendarBlank,
  HandCoins,
  ShieldCheck,
  Warning,
  TrendUp
} from "@phosphor-icons/react";
import ToolShell from "./ToolShell";
import { tinhNganSachMuaNha, BudgetResult } from "../lib/muaNha";

const STORAGE_KEY = "tien-ich-mua-nha-phu-hop";

const formatNumber = (num: number | string): string => {
  if (num === undefined || num === null) return "";
  const clean = String(num).replace(/\D/g, "");
  if (!clean) return "";
  return Number(clean).toLocaleString("vi-VN");
};

const parseNumber = (str: string): number => {
  if (!str) return 0;
  const clean = str.replace(/\D/g, "");
  return Number(clean) || 0;
};

const MuaNhaTool = () => {
  const [vonTuCoStr, setVonTuCoStr] = useState("1.500.000.000");
  const [thuNhapStr, setThuNhapStr] = useState("40.000.000");
  const [chiTieuStr, setChiTieuStr] = useState("15.000.000");
  const [laiSuatNam, setLaiSuatNam] = useState("8.5");
  const [thoiHanVayNam, setThoiHanVayNam] = useState("20");
  const [tyLeTraNo, setTyLeTraNo] = useState("50"); // Tỷ lệ thu nhập còn lại dành để trả nợ (%)
  const [khongVay, setKhongVay] = useState(false);
  const [phuongThucTra, setPhuongThucTra] = useState<"giamDan" | "deu">("giamDan");

  const [result, setResult] = useState<BudgetResult | null>(null);

  // Khôi phục dữ liệu đã nhập trong phiên
  useEffect(() => {
    try {
      const daLuu = sessionStorage.getItem(STORAGE_KEY);
      if (daLuu) {
        const du = JSON.parse(daLuu);
        if (du.vonTuCoStr) setVonTuCoStr(du.vonTuCoStr);
        if (du.thuNhapStr) setThuNhapStr(du.thuNhapStr);
        if (du.chiTieuStr) setChiTieuStr(du.chiTieuStr);
        if (du.laiSuatNam) setLaiSuatNam(du.laiSuatNam);
        if (du.thoiHanVayNam) setThoiHanVayNam(du.thoiHanVayNam);
        if (du.tyLeTraNo) setTyLeTraNo(du.tyLeTraNo);
        if (du.khongVay !== undefined) setKhongVay(du.khongVay);
        if (du.phuongThucTra) setPhuongThucTra(du.phuongThucTra);
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // Tính toán ngân sách theo thời gian thực mỗi khi đầu vào thay đổi
  useEffect(() => {
    const vonTuCo = parseNumber(vonTuCoStr);
    const thuNhapThang = parseNumber(thuNhapStr);
    const chiTieuThang = parseNumber(chiTieuStr);
    const laiSuat = parseFloat(laiSuatNam);
    const thoiHan = Number(thoiHanVayNam);
    const tyLe = Number(tyLeTraNo);

    if (vonTuCo >= 0 && thuNhapThang > 0 && chiTieuThang >= 0) {
      if (khongVay) {
        setResult({
          M_max: 0,
          V_max: 0,
          P_max: vonTuCo,
          phanTramTuCo: 100,
          phanTramVay: 0,
          soTienConLai: Math.max(0, thuNhapThang - chiTieuThang),
          safetyLevel: "high",
        });
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ vonTuCoStr, thuNhapStr, chiTieuStr, laiSuatNam, thoiHanVayNam, tyLeTraNo, khongVay, phuongThucTra })
        );
      } else if (laiSuat >= 0 && thoiHan > 0) {
        const res = tinhNganSachMuaNha(vonTuCo, thuNhapThang, chiTieuThang, laiSuat, thoiHan, tyLe, phuongThucTra);
        setResult(res);
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ vonTuCoStr, thuNhapStr, chiTieuStr, laiSuatNam, thoiHanVayNam, tyLeTraNo, khongVay, phuongThucTra })
        );
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [vonTuCoStr, thuNhapStr, chiTieuStr, laiSuatNam, thoiHanVayNam, tyLeTraNo, khongVay, phuongThucTra]);

  return (
    <ToolShell
      nhan="Tiện ích tài chính"
      tieuDe="Mua nhà"
      tieuDeNhan="phù hợp"
      moTa="Công cụ hoạch định ngân sách, xác định giá trị căn nhà tối đa có thể mua dựa trên tài chính cá nhân."
      variant="warm"
      wide
    >
      <div className="grid overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm lg:grid-cols-[380px_minmax(0,1fr)]">

        {/* CỘT TRÁI: FORM NHẬP THÔNG TIN */}
        <div className="bg-neutral-50/60 p-4 sm:p-8 border-b border-neutral-200 lg:border-b-0 lg:border-r no-print flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-neutral-900">Năng lực tài chính</h2>
              <p className="text-sm text-neutral-500 mt-0.5">
                Nhập các chỉ số tài chính cá nhân để phân tích ngân sách.
              </p>
            </div>

            <div className="space-y-5">
              {/* Số vốn tự có */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-sm font-bold text-neutral-700">
                    Số vốn tự có hiện tại (VNĐ) <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] font-bold text-neutral-800 bg-neutral-200/60 px-2 py-0.5 rounded">
                    {vonTuCoStr ? vonTuCoStr + " đ" : "0 đ"}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-semibold">
                    ₫
                  </span>
                  <input
                    type="text"
                    value={vonTuCoStr}
                    onChange={(e) => setVonTuCoStr(formatNumber(e.target.value))}
                    required
                    placeholder="Ví dụ: 1.500.000.000"
                    className="w-full h-11 pl-8 pr-4 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all placeholder:text-neutral-300"
                  />
                </div>
                <input
                  type="range"
                  min={100000000}
                  max={20000000000}
                  step={50000000}
                  value={parseNumber(vonTuCoStr)}
                  onChange={(e) => setVonTuCoStr(formatNumber(e.target.value))}
                  className="w-full accent-amber-600 mt-2 cursor-pointer h-1 bg-neutral-200 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] font-medium text-neutral-400 mt-1">
                  <span>100 triệu</span>
                  <span>10 tỷ</span>
                  <span>20 tỷ</span>
                </div>
              </div>

              {/* Checkbox mua nhà không vay */}
              <div className="flex items-center gap-2.5 py-2.5 px-3.5 bg-amber-50/40 rounded-xl border border-amber-200/40 select-none">
                <input
                  type="checkbox"
                  id="khongVay"
                  checked={khongVay}
                  onChange={(e) => setKhongVay(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-500 accent-amber-600 cursor-pointer"
                />
                <label htmlFor="khongVay" className="text-xs sm:text-sm font-bold text-amber-900 cursor-pointer">
                  Mua 100% bằng vốn tự có (Không vay)
                </label>
              </div>

              {/* Thu nhập cố định */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-sm font-bold text-neutral-700">
                    Tổng thu nhập hàng tháng (VNĐ) <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] font-bold text-neutral-800 bg-neutral-200/60 px-2 py-0.5 rounded">
                    {thuNhapStr ? thuNhapStr + " đ" : "0 đ"}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-semibold">
                    ₫
                  </span>
                  <input
                    type="text"
                    value={thuNhapStr}
                    onChange={(e) => setThuNhapStr(formatNumber(e.target.value))}
                    required
                    placeholder="Ví dụ: 40.000.000"
                    className="w-full h-11 pl-8 pr-4 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all placeholder:text-neutral-300"
                  />
                </div>
                <input
                  type="range"
                  min={5000000}
                  max={500000000}
                  step={1000000}
                  value={parseNumber(thuNhapStr)}
                  onChange={(e) => setThuNhapStr(formatNumber(e.target.value))}
                  className="w-full accent-amber-600 mt-2 cursor-pointer h-1 bg-neutral-200 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] font-medium text-neutral-400 mt-1">
                  <span>5 triệu</span>
                  <span>250 triệu</span>
                  <span>500 triệu</span>
                </div>
              </div>

              {/* Chi tiêu hàng tháng */}
              <div>
                <label className="block text-sm font-bold text-neutral-700 mb-1.5">
                  Chi tiêu hàng tháng (VNĐ) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-semibold">
                    ₫
                  </span>
                  <input
                    type="text"
                    value={chiTieuStr}
                    onChange={(e) => setChiTieuStr(formatNumber(e.target.value))}
                    required
                    placeholder="Ví dụ: 15.000.000"
                    className="w-full h-11 pl-8 pr-4 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all placeholder:text-neutral-300"
                  />
                </div>
              </div>

              {/* PHẦN NHẬP KHOẢN VAY - SẼ BỊ VÔ HIỆU HÓA KHI KHÔNG VAY */}
              <div className={`space-y-5 transition-all duration-300 ${khongVay ? "opacity-30 pointer-events-none select-none" : ""}`}>
                {/* Lãi suất & Thời hạn */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-1.5">
                      Lãi suất vay (%/năm)
                    </label>
                    <div className="relative">
                      <Percent className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={15} />
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={laiSuatNam}
                        onChange={(e) => setLaiSuatNam(e.target.value)}
                        disabled={khongVay}
                        required={!khongVay}
                        placeholder="8.5"
                        className="w-full h-11 pl-8 pr-3 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all disabled:bg-neutral-100 disabled:text-neutral-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-1.5">
                      Thời hạn vay (Năm)
                    </label>
                    <div className="relative">
                      <CalendarBlank className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={15} />
                      <input
                        type="number"
                        min="5"
                        max="35"
                        value={thoiHanVayNam}
                        onChange={(e) => setThoiHanVayNam(e.target.value)}
                        disabled={khongVay}
                        required={!khongVay}
                        placeholder="20"
                        className="w-full h-11 pl-8 pr-3 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all disabled:bg-neutral-100 disabled:text-neutral-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Tỷ lệ trả nợ tối đa */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-sm font-bold text-neutral-700 leading-normal">
                      Tỷ lệ thu nhập còn lại trả nợ (%)
                    </label>
                    <span className="text-xs font-black text-amber-700">{tyLeTraNo}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    step={5}
                    value={tyLeTraNo}
                    onChange={(e) => setTyLeTraNo(e.target.value)}
                    disabled={khongVay}
                    className="w-full accent-amber-600 cursor-pointer h-1 bg-neutral-200 rounded-lg appearance-none disabled:bg-neutral-200"
                  />
                  <p className="text-sm text-neutral-500 mt-1 leading-relaxed">
                    Ngân hàng khuyến nghị mức an toàn từ 40% - 50% thu nhập thặng dư.
                  </p>
                </div>

                {/* Phương thức trả nợ mong muốn */}
                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-1.5">
                    Phương thức trả nợ mong muốn
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-200/60 rounded-xl border border-neutral-200/80">
                    <button
                      type="button"
                      onClick={() => setPhuongThucTra("giamDan")}
                      disabled={khongVay}
                      className={`py-2 text-xs font-bold rounded-lg transition-all ${phuongThucTra === "giamDan"
                        ? "bg-white text-neutral-900 shadow-sm"
                        : "text-neutral-500 hover:text-neutral-700"
                        }`}
                    >
                      Dư nợ giảm dần
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhuongThucTra("deu")}
                      disabled={khongVay}
                      className={`py-2 text-xs font-bold rounded-lg transition-all ${phuongThucTra === "deu"
                        ? "bg-white text-neutral-900 shadow-sm"
                        : "text-neutral-500 hover:text-neutral-700"
                        }`}
                    >
                      Gốc + Lãi đều
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-neutral-200/80">
            <div className="flex items-start gap-2 text-sm text-amber-800 bg-amber-50/50 p-3.5 rounded-xl border border-amber-200/40">
              <Info size={18} className="shrink-0 mt-0.5 text-amber-600" />
              <p className="leading-relaxed font-semibold">
                {khongVay
                  ? "Không phát sinh nghĩa vụ trả nợ ngân hàng hàng tháng."
                  : phuongThucTra === "giamDan"
                    ? "Công thức dựa trên mức chi trả tháng đầu tiên của khoản vay dư nợ giảm dần để bảo toàn khả năng trả nợ tốt nhất."
                    : "Công thức dựa trên khoản thanh toán gốc + lãi trả đều hàng tháng cố định trong suốt kỳ hạn vay."}
              </p>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: KẾT QUẢ HIỂN THỊ KHUYẾN NGHỊ */}
        <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between min-w-0 w-full overflow-hidden">
          {!result || result.P_max === 0 ? (
            <div className="flex h-full min-h-[380px] flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-400 mb-3">
                <HandCoins size={24} />
              </div>
              <h3 className="text-base font-bold text-neutral-800">Chưa có kết quả</h3>
              <p className="mt-1 max-w-xs text-xs text-neutral-400">
                Hãy điền đúng số tiền vốn và thu nhập ở cột trái để phân tích ngân sách mua nhà.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* HERO CARD: GIÁ TRỊ NHÀ TỐI ĐA */}
              <div className="p-6 rounded-2xl border border-amber-200/50 bg-[#fffaf1] relative overflow-hidden">
                <span className="text-[11px] uppercase tracking-wider font-bold text-amber-700 bg-amber-100/60 px-2.5 py-0.5 rounded">
                  Giá trị nhà tối đa nên mua
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#a87c38] mt-3">
                  {result.P_max.toLocaleString("vi-VN")} đ
                </h2>
                <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">
                  Ngân sách được tính toán dựa trên vốn tự có sẵn có kết hợp với định mức vay khả thi tối đa.
                </p>

                {/* Thanh LTV progress bar */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold text-neutral-700">
                    <span>Vốn tự có: {result.phanTramTuCo}%</span>
                    <span>Vay ngân hàng: {result.phanTramVay}%</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-neutral-200 flex overflow-hidden">
                    <div
                      className="bg-amber-500 transition-all duration-500"
                      style={{ width: `${result.phanTramTuCo}%` }}
                    />
                    <div
                      className="bg-neutral-800 transition-all duration-500"
                      style={{ width: `${result.phanTramVay}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* TÓM TẮT CHỈ SỐ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-neutral-50/80 border border-neutral-200 relative">
                  <span className="text-xs font-bold text-neutral-500 block mb-1">
                    Khoản vay ngân hàng tối đa
                  </span>
                  <span className="text-base font-bold text-neutral-900 block">
                    {result.V_max.toLocaleString("vi-VN")} đ
                  </span>
                  <p className="text-xs text-neutral-400 mt-1 leading-normal">
                    {khongVay
                      ? "Không sử dụng đòn bẩy tài chính."
                      : phuongThucTra === "giamDan"
                        ? "Tính theo: Gốc cố định, lãi giảm dần (giới hạn tháng đầu)."
                        : "Tính theo: Gốc + Lãi trả đều hàng tháng cố định."}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50/80 border border-neutral-200">
                  <span className="text-xs font-bold text-neutral-500 block mb-1">
                    {phuongThucTra === "giamDan" ? "Số tiền trả nợ tháng đầu" : "Số tiền trả nợ mỗi tháng"}
                  </span>
                  <span className="text-base font-bold text-neutral-900 block">
                    {result.M_max.toLocaleString("vi-VN")} đ
                  </span>
                  <p className="text-xs text-neutral-400 mt-1 leading-normal">
                    {khongVay ? "Không phát sinh dư nợ ngân hàng." : "Mức tối đa phải chi trả theo tỷ lệ thiết lập."}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50/80 border border-neutral-200">
                  <span className="text-xs font-bold text-neutral-500 block mb-1">
                    Chi tiêu/tích lũy còn lại
                  </span>
                  <span className="text-base font-bold text-neutral-900 block">
                    {result.soTienConLai.toLocaleString("vi-VN")} đ
                  </span>
                  <p className="text-xs text-neutral-400 mt-1 leading-normal">
                    {khongVay ? "Toàn bộ thặng dư thu nhập được tích lũy." : "Số dư ngân sách thặng dư hàng tháng sau trả nợ."}
                  </p>
                </div>
              </div>

              {/* ALERT BADGE: AN TOÀN THEO TỶ LỆ VỐN TỰ CÓ */}
              <div className="mt-2">
                {result.safetyLevel === "high" && (
                  <div className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 text-xs leading-5 text-emerald-900">
                    <ShieldCheck className="shrink-0 mt-0.5 text-emerald-600" size={18} weight="fill" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-emerald-800">
                        {khongVay ? "An toàn vốn tự có tuyệt đối: 100% tự có" : "An toàn theo tỷ lệ vốn tự có: Cao"}
                      </p>
                      <p className="mt-1 text-neutral-650 text-xs sm:text-sm leading-relaxed">
                        {khongVay
                          ? "Bạn đã lựa chọn thanh toán hoàn toàn bằng vốn tự có mà không cần đi vay ngân hàng. Đây là trạng thái tài chính lý tưởng nhất để sở hữu nhà. Bạn không chịu bất kỳ áp lực trả nợ hay lãi suất hàng tháng nào, toàn bộ thu nhập thặng dư được tích lũy trọn vẹn."
                          : "Số vốn tự có hiện tại của bạn chiếm trên 50% giá trị căn nhà. Đây là tỷ lệ tài chính vô cùng lý tưởng để sở hữu nhà. Bạn sẽ ít chịu áp lực chi trả lãi suất và nợ gốc hàng tháng, đảm bảo cuộc sống thảnh thơi và hồ sơ vay dễ dàng được duyệt."}
                      </p>
                    </div>
                  </div>
                )}

                {result.safetyLevel === "medium" && (
                  <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50/30 p-4 text-xs leading-5 text-amber-900">
                    <Info className="shrink-0 mt-0.5 text-amber-600" size={18} weight="fill" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-amber-800">An toàn theo tỷ lệ vốn tự có: Trung bình</p>
                      <p className="mt-1 text-neutral-650 text-xs sm:text-sm leading-relaxed">
                        Tỷ lệ vốn tự có chiếm khoảng 30% - 50% giá trị căn nhà. Đây là định mức tài chính ở ngưỡng an toàn vừa phải. Bạn cần cân đối kỹ các khoản chi tiêu gia đình khác, tránh phát sinh nợ xấu và đảm bảo công việc/thu nhập luôn ổn định.
                      </p>
                    </div>
                  </div>
                )}

                {result.safetyLevel === "low" && (
                  <div className="flex gap-3 rounded-xl border border-rose-200 bg-rose-50/30 p-4 text-xs leading-5 text-rose-950">
                    <Warning className="shrink-0 mt-0.5 text-rose-600" size={18} weight="fill" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-rose-900">An toàn theo tỷ lệ vốn tự có: Rủi ro cao</p>
                      <p className="mt-1 text-neutral-650 text-xs sm:text-sm leading-relaxed">
                        Vốn tự có hiện tại của bạn dưới 30% giá trị căn nhà. Với tỷ lệ vay trên 70%, gánh nặng nợ gốc và lãi hàng tháng sẽ là áp lực tài chính rất nặng nề. Hơn nữa, ngân hàng cũng thường yêu cầu vốn tự có tối thiểu 30%. Bạn nên tiếp tục tích lũy thêm hoặc cân đối tìm căn nhà có giá trị thấp hơn.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Lời khuyên thị trường */}
              <div className="border-t border-neutral-100 pt-5 space-y-4">
                <div className="flex gap-3 rounded-xl border border-blue-200/40 bg-blue-50/40 p-4 text-sm leading-relaxed text-blue-900">
                  <TrendUp className="shrink-0 mt-0.5 text-blue-600" size={18} weight="bold" />
                  <div>
                    <span className="font-bold text-blue-800">Lời khuyên từ chuyên gia:</span>
                    <p className="mt-0.5 text-neutral-600 text-sm leading-relaxed">
                      Mẹo: Hãy cố gắng đàm phán kỳ hạn vay dài nhất có thể (ví dụ 25 - 30 năm) để giảm bớt tiền gốc phải trả hàng tháng, sau đó chủ động trả nợ trước hạn khi tích lũy đủ dòng tiền.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-sm font-medium text-amber-600">
                  <Info size={16} className="shrink-0 mt-0.5 text-amber-600" />
                  <p>Kết quả chỉ mang tính chất tham khảo.</p>
                </div>
              </div>

            </div>
          )}
        </div>

      </div>
    </ToolShell>
  );
};

export default MuaNhaTool;
