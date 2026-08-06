"use client";

import { useEffect, useState } from "react";
// @ts-ignore
import {
  CalendarBlank,
  CurrencyCircleDollar,
  Percent,
  DownloadSimple,
  Printer,
  ListNumbers,
  Info,
  CheckCircle,
} from "@phosphor-icons/react";
import ToolShell from "./ToolShell";
import { tinhLaiVay, CalculationResult, PhuongThucTra } from "../lib/laiVay";

const STORAGE_KEY = "tien-ich-tinh-lai-vay";
const PAGE_SIZE = 12;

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

const TinhLaiVayTool = () => {
  const [soTienVayStr, setSoTienVayStr] = useState("1.000.000.000");
  const [thoiHanVay, setThoiHanVay] = useState("10");
  const [donViThoiHan, setDonViThoiHan] = useState<"nam" | "thang">("nam");
  const [laiSuatNam, setLaiSuatNam] = useState("8.5");
  const [phuongThuc, setPhuongThuc] = useState<PhuongThucTra>("giamDan");

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    try {
      const daLuu = sessionStorage.getItem(STORAGE_KEY);
      if (daLuu) {
        const du = JSON.parse(daLuu);
        if (du.soTienVayStr) setSoTienVayStr(du.soTienVayStr);
        if (du.thoiHanVay) setThoiHanVay(du.thoiHanVay);
        if (du.donViThoiHan) setDonViThoiHan(du.donViThoiHan);
        if (du.laiSuatNam) setLaiSuatNam(du.laiSuatNam);
        if (du.phuongThuc) setPhuongThuc(du.phuongThuc);
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const tongTienVay = parseNumber(soTienVayStr);
    const hanVay = Number(thoiHanVay);
    const laiSuat = parseFloat(laiSuatNam);

    if (tongTienVay > 0 && hanVay > 0 && laiSuat >= 0) {
      const res = tinhLaiVay(tongTienVay, hanVay, donViThoiHan, laiSuat, phuongThuc);
      setResult(res);
      setCurrentPage(1);
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ soTienVayStr, thoiHanVay, donViThoiHan, laiSuatNam, phuongThuc })
      );
    } else {
      setResult(null);
    }
  }, [soTienVayStr, thoiHanVay, donViThoiHan, laiSuatNam, phuongThuc]);

  const exportToCSV = () => {
    if (!result) return;
    const headers = [
      "Ky (Thang)",
      "Du no dau ky (VND)",
      "Tien goc (VND)",
      "Tien lai (VND)",
      "Tong tra (VND)",
      "Du no cuoi ky (VND)",
    ];

    const rows: (string | number)[][] = result.lichTraNo.map((item) => [
      item.ky,
      item.duNoDauKy,
      item.tienGoc,
      item.tienLai,
      item.tongTra,
      item.duNoCuoiKy,
    ]);

    rows.push(["Tong cong", "", result.tongTienGoc, result.tongTienLai, result.tongGocLai, ""]);

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `lich-tra-no-${phuongThuc === "giamDan" ? "giam-dan" : "co-dinh"}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const totalItems = result?.lichTraNo.length || 0;
  const totalPages = Math.ceil(totalItems / PAGE_SIZE);
  const paginatedData =
    result?.lichTraNo.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE
    ) || [];

  return (
    <ToolShell
      nhan="Tiện ích tài chính"
      tieuDe="Tính lãi vay"
      tieuDeNhan="mua nhà"
      moTa="Công cụ hoạch định ngân sách và lịch trả nợ chi tiết theo tháng cho các gói vay mua Bất động sản."
      variant="warm"
      wide
    >
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="grid overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm lg:grid-cols-[380px_minmax(0,1fr)]">

        {/* CỘT TRÁI: FORM NHẬP THÔNG TIN */}
        <div className="bg-neutral-50/60 p-4 sm:p-8 border-b border-neutral-200 lg:border-b-0 lg:border-r no-print flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-neutral-900">Thông tin khoản vay</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Điền thông tin để tính lịch thanh toán chi tiết.
              </p>
            </div>

            <div className="space-y-5">
              {/* Số tiền cần vay */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                  Số tiền cần vay (VNĐ) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-semibold">
                    ₫
                  </span>
                  <input
                    type="text"
                    value={soTienVayStr}
                    onChange={(e) => setSoTienVayStr(formatNumber(e.target.value))}
                    required
                    placeholder="1.000.000.000"
                    className="w-full h-11 pl-8 pr-4 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all placeholder:text-neutral-300"
                  />
                </div>
                <input
                  type="range"
                  min={10000000}
                  max={20000000000}
                  step={50000000}
                  value={parseNumber(soTienVayStr)}
                  onChange={(e) => setSoTienVayStr(formatNumber(e.target.value))}
                  className="w-full accent-amber-600 mt-2 cursor-pointer h-1 bg-neutral-200 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] font-medium text-neutral-400 mt-1">
                  <span>10 triệu</span>
                  <span>10 tỷ</span>
                  <span>20 tỷ</span>
                </div>
              </div>

              {/* Thời hạn vay */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                  Thời hạn vay <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1 min-w-0">
                    <input
                      type="number"
                      value={thoiHanVay}
                      onChange={(e) => setThoiHanVay(e.target.value)}
                      required
                      min={1}
                      max={donViThoiHan === "nam" ? 40 : 480}
                      className="w-full h-11 px-3.5 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all"
                    />
                  </div>
                  <div className="flex bg-neutral-200/60 p-1 rounded-xl border border-neutral-200/80 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setDonViThoiHan("nam");
                        setThoiHanVay("10");
                      }}
                      className={`px-2.5 sm:px-3 py-1 text-xs font-bold rounded-lg transition-all ${donViThoiHan === "nam"
                        ? "bg-white text-neutral-900 shadow-sm"
                        : "text-neutral-500 hover:text-neutral-700"
                        }`}
                    >
                      Năm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDonViThoiHan("thang");
                        setThoiHanVay("120");
                      }}
                      className={`px-2.5 sm:px-3 py-1 text-xs font-bold rounded-lg transition-all ${donViThoiHan === "thang"
                        ? "bg-white text-neutral-900 shadow-sm"
                        : "text-neutral-500 hover:text-neutral-700"
                        }`}
                    >
                      Tháng
                    </button>
                  </div>
                </div>
              </div>

              {/* Lãi suất */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                  Lãi suất vay (%/năm) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Percent className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={laiSuatNam}
                    onChange={(e) => setLaiSuatNam(e.target.value)}
                    required
                    placeholder="8.5"
                    className="w-full h-11 pl-9 pr-4 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all"
                  />
                </div>
              </div>

              {/* Phương thức trả nợ */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-2">
                  Phương thức trả nợ
                </label>
                <div className="space-y-2">
                  <div
                    onClick={() => setPhuongThuc("giamDan")}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${phuongThuc === "giamDan"
                      ? "bg-white border-amber-500 ring-1 ring-amber-500/20 shadow-sm"
                      : "bg-white/60 border-neutral-200 hover:border-neutral-300"
                      }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-neutral-900">Dư nợ giảm dần</span>
                      {phuongThuc === "giamDan" && (
                        <CheckCircle size={16} weight="fill" className="text-amber-600" />
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 leading-relaxed">
                      Gốc cố định, lãi giảm dần theo số nợ thực tế còn lại.
                    </p>
                  </div>

                  <div
                    onClick={() => setPhuongThuc("banDau")}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${phuongThuc === "banDau"
                      ? "bg-white border-amber-500 ring-1 ring-amber-500/20 shadow-sm"
                      : "bg-white/60 border-neutral-200 hover:border-neutral-300"
                      }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-neutral-900">Dư nợ ban đầu</span>
                      {phuongThuc === "banDau" && (
                        <CheckCircle size={16} weight="fill" className="text-amber-600" />
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 leading-relaxed">
                      Gốc + lãi chia đều bằng nhau, số tiền nộp không đổi mỗi tháng.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-neutral-200/80 flex items-start gap-2 text-[11px] text-neutral-400">
            <Info size={15} className="shrink-0 mt-0.5" />
            <p>Kết quả mang tính chất tham khảo. Lãi suất thực tế có thể thay đổi tùy thuộc vào chính sách ưu đãi của ngân hàng.</p>
          </div>
        </div>

        {/* CỘT PHẢI: KẾT QUẢ HIỂN THỊ */}
        <div id="print-area" className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between min-w-0 w-full overflow-hidden">
          {!result ? (
            <div className="flex h-full min-h-[380px] flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-400 mb-3">
                <CurrencyCircleDollar size={24} />
              </div>
              <h3 className="text-base font-bold text-neutral-800">Chưa có dữ liệu tính toán</h3>
              <p className="mt-1 max-w-xs text-xs text-neutral-400">
                Vui lòng điền thông tin khoản vay ở cột bên trái để hiển thị bảng lịch trả nợ.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Header Kết Quả & Action Buttons */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-100 pb-6">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded">
                    Tổng quan khoản vay
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mt-2">
                    {soTienVayStr} đ
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Thời hạn {thoiHanVay} {donViThoiHan === "nam" ? "năm" : "tháng"} • Lãi suất {laiSuatNam}%/năm
                  </p>
                </div>

                <div className="flex items-center gap-2 no-print shrink-0">
                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-all shadow-sm"
                  >
                    <DownloadSimple size={14} />
                    <span>Xuất CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-all shadow-sm"
                  >
                    <Printer size={14} />
                    <span>In bảng tính</span>
                  </button>
                </div>
              </div>

              {/* Summary Metrics (3 Cards) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-neutral-50/80 border border-neutral-100">
                  <span className="text-[11px] font-medium text-neutral-400 block mb-1">
                    {phuongThuc === "giamDan" ? "Tháng đầu tiên" : "Hàng tháng (Cố định)"}
                  </span>
                  <span className="text-lg font-bold text-neutral-900 block">
                    {result.traThangDau.toLocaleString("vi-VN")} đ
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50/80 border border-neutral-100">
                  <span className="text-[11px] font-medium text-neutral-400 block mb-1">
                    Tổng tiền lãi phải trả
                  </span>
                  <span className="text-lg font-bold text-amber-700 block">
                    {result.tongTienLai.toLocaleString("vi-VN")} đ
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/60">
                  <span className="text-[11px] font-medium text-amber-800/80 block mb-1">
                    Tổng gốc + lãi thanh toán
                  </span>
                  <span className="text-lg font-bold text-amber-900 block">
                    {result.tongGocLai.toLocaleString("vi-VN")} đ
                  </span>
                </div>
              </div>

              {/* Schedule Table */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                    <ListNumbers size={16} className="text-neutral-400" />
                    <span>Lịch thanh toán theo tháng</span>
                  </h3>
                  <span className="text-xs text-neutral-400">
                    Trang {currentPage} / {totalPages}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-neutral-200/80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-50 border-b border-neutral-200/80 text-neutral-500 font-semibold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="px-3.5 py-3 text-center">Kỳ</th>
                        <th className="px-3.5 py-3 text-right">Dư nợ đầu</th>
                        <th className="px-3.5 py-3 text-right">Tiền gốc</th>
                        <th className="px-3.5 py-3 text-right">Tiền lãi</th>
                        <th className="px-3.5 py-3 text-right font-bold text-neutral-900 bg-neutral-100/50">
                          Tổng trả
                        </th>
                        <th className="px-3.5 py-3 text-right">Dư nợ cuối</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-neutral-700">
                      {paginatedData.map((item) => (
                        <tr key={item.ky} className="hover:bg-neutral-50/60 transition-colors">
                          <td className="px-3.5 py-2.5 text-center font-medium text-neutral-900">
                            Tháng {item.ky}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono text-neutral-500">
                            {item.duNoDauKy.toLocaleString("vi-VN")}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono">
                            {item.tienGoc.toLocaleString("vi-VN")}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono text-neutral-500">
                            {item.tienLai.toLocaleString("vi-VN")}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono font-bold text-amber-700 bg-amber-50/30">
                            {item.tongTra.toLocaleString("vi-VN")}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-mono text-neutral-500">
                            {item.duNoCuoiKy.toLocaleString("vi-VN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Phân trang */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 no-print">
                    <span className="text-xs text-neutral-400">
                      Hiển thị {((currentPage - 1) * PAGE_SIZE) + 1} - {Math.min(currentPage * PAGE_SIZE, totalItems)} / {totalItems} tháng
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="h-8 w-8 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center justify-center text-xs font-bold"
                      >
                        ‹
                      </button>

                      <div className="flex items-center gap-1 px-1">
                        {Array.from({ length: totalPages }).map((_, idx) => {
                          const pageNum = idx + 1;
                          if (
                            pageNum === 1 ||
                            pageNum === totalPages ||
                            Math.abs(pageNum - currentPage) <= 1
                          ) {
                            return (
                              <button
                                key={pageNum}
                                type="button"
                                onClick={() => setCurrentPage(pageNum)}
                                className={`h-8 min-w-8 px-2 rounded-lg text-xs font-bold border transition-all ${currentPage === pageNum
                                  ? "bg-neutral-900 text-white border-neutral-900"
                                  : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                                  }`}
                              >
                                {pageNum}
                              </button>
                            );
                          }
                          if (
                            pageNum === 2 ||
                            pageNum === totalPages - 1
                          ) {
                            return <span key={pageNum} className="text-neutral-300 text-xs px-0.5">..</span>;
                          }
                          return null;
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="h-8 w-8 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center justify-center text-xs font-bold"
                      >
                        ›
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </ToolShell>
  );
};

export default TinhLaiVayTool;