"use client";

import { useEffect, useState, useRef } from "react";
import {
  CalendarBlank,
  CheckCircle,
  Info,
  WarningCircle,
} from "@phosphor-icons/react";
import ToolShell from "./ToolShell";
import { analyzeFengShui, FengShuiResult, SON_HUONGS } from "../lib/compassFengShui";

const NAM_HIEN_TAI = new Date().getFullYear();
const STORAGE_KEY = "tien-ich-la-ban-phong-thuy";

const KetNoiTool = () => {
  const [namSinh, setNamSinh] = useState("1995");
  const [gioiTinh, setGioiTinh] = useState<"Nam" | "Nữ">("Nam");
  const [degree, setDegree] = useState<number>(120.5);
  const [isCompassActive, setIsCompassActive] = useState(false);
  const [hasSensorPermission, setHasSensorPermission] = useState<boolean | null>(null);
  const [result, setResult] = useState<FengShuiResult | null>(null);

  const compassRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  // Khôi phục phiên làm việc trước đó nếu có
  useEffect(() => {
    try {
      const daLuu = sessionStorage.getItem(STORAGE_KEY);
      if (daLuu) {
        const du = JSON.parse(daLuu);
        if (du.namSinh) setNamSinh(du.namSinh);
        if (du.gioiTinh) setGioiTinh(du.gioiTinh);
        if (typeof du.degree === "number") setDegree(du.degree);
      }
    } catch (e) {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // Thực hiện phân tích mỗi khi inputs thay đổi
  useEffect(() => {
    const y = Number(namSinh);
    if (y >= 1900 && y <= NAM_HIEN_TAI && typeof degree === "number") {
      const res = analyzeFengShui(y, gioiTinh, degree);
      setResult(res);
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ namSinh, gioiTinh, degree })
      );
    } else {
      setResult(null);
    }
  }, [namSinh, gioiTinh, degree]);

  // Xử lý sự kiện cảm biến xoay la bàn
  useEffect(() => {
    if (!isCompassActive) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      let heading = 0;
      if ("webkitCompassHeading" in e) {
        heading = (e as any).webkitCompassHeading;
      } else if (e.alpha !== null) {
        heading = (360 - e.alpha) % 360;
      }
      setDegree(Math.round(heading * 10) / 10);
    };

    window.addEventListener("deviceorientation", handleOrientation, true);
    return () => {
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [isCompassActive]);

  // Xử lý kéo xoay đĩa la bàn thủ công
  const handleStart = (clientX: number, clientY: number) => {
    if (isCompassActive) return; // Khóa kéo xoay bằng tay khi đang đo tự động qua cảm biến
    isDragging.current = true;
    handleMove(clientX, clientY);
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging.current || !compassRef.current) return;
    const rect = compassRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    let mouseAngle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (mouseAngle < 0) {
      mouseAngle += 360;
    }

    let houseDegree = (360 - mouseAngle) % 360;
    setDegree(Math.round(houseDegree * 10) / 10);
  };

  const handleEnd = () => {
    isDragging.current = false;
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging.current) {
        handleMove(e.clientX, e.clientY);
      }
    };
    const onMouseUp = () => {
      handleEnd();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isDragging.current) {
        if (e.cancelable) {
          e.preventDefault(); // Ngăn chặn cuộn trang trên mobile khi đang xoay la bàn
        }
        if (e.touches[0]) {
          handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }
    };
    const onTouchEnd = () => {
      handleEnd();
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [isCompassActive]);

  const requestCompassPermission = async () => {
    if (
      typeof window !== "undefined" &&
      typeof DeviceOrientationEvent !== "undefined" &&
      (DeviceOrientationEvent as any).requestPermission
    ) {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission();
        if (permission === "granted") {
          setHasSensorPermission(true);
          setIsCompassActive(true);
        } else {
          setHasSensorPermission(false);
          alert("Trình duyệt từ chối cấp quyền truy cập cảm biến hướng thiết bị.");
        }
      } catch (err) {
        console.error(err);
        setHasSensorPermission(false);
      }
    } else {
      setHasSensorPermission(true);
      setIsCompassActive(true);
    }
  };

  const stopCompass = () => {
    setIsCompassActive(false);
  };

  // Tạo các nhãn 24 sơn hướng cho SVG
  const renderSonHuongTexts = () => {
    return SON_HUONGS.map((sh, idx) => {
      const angle = (idx * 15 - 15 + 360) % 360;
      const angleRad = (angle * Math.PI) / 180;
      const radius = 115;
      const x = 150 + radius * Math.sin(angleRad);
      const y = 150 - radius * Math.cos(angleRad);
      const rotate = angle;

      return (
        <g key={idx} transform={`translate(${x}, ${y}) rotate(${rotate})`}>
          <text
            x="0"
            y="0"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[6px] font-bold fill-neutral-700 select-none"
          >
            {sh.sonHuong}
          </text>
        </g>
      );
    });
  };

  // Tạo 8 hướng lớn N, NE, E, SE, S, SW, W, NW
  const render8HuongTexts = () => {
    const huongs = [
      { ten: "N", angle: 0, text: "BẮC" },
      { ten: "NE", angle: 45, text: "Đ.BẮC" },
      { ten: "E", angle: 90, text: "ĐÔNG" },
      { ten: "SE", angle: 135, text: "Đ.NAM" },
      { ten: "S", angle: 180, text: "NAM" },
      { ten: "SW", angle: 225, text: "T.NAM" },
      { ten: "W", angle: 270, text: "TÂY" },
      { ten: "NW", angle: 315, text: "T.BẮC" },
    ];

    return huongs.map((h, idx) => {
      const angleRad = (h.angle * Math.PI) / 180;
      const radius = 80;
      const x = 150 + radius * Math.sin(angleRad);
      const y = 150 - radius * Math.cos(angleRad);

      return (
        <g key={idx} transform={`translate(${x}, ${y})`}>
          <circle r="9" className="fill-neutral-100 stroke-neutral-300 stroke-[0.5]" />
          <text
            x="0"
            y="0.5"
            textAnchor="middle"
            dominantBaseline="middle"
            className={`text-[5px] font-extrabold select-none ${
              h.ten === "S"
                ? "fill-red-600 font-black text-[6px]"
                : h.ten === "N"
                ? "fill-blue-700 font-black text-[6px]"
                : "fill-neutral-800"
            }`}
          >
            {h.ten}
          </text>
        </g>
      );
    });
  };

  return (
    <ToolShell
      nhan="Tiện ích"
      tieuDe="La bàn"
      tieuDeNhan="phong thủy"
      moTa="Đo đạc hướng nhà trực tiếp qua cảm biến thiết bị hoặc tương tác xoay đĩa la bàn để tra cứu Bát Trạch & 24 Sơn hướng"
      variant="warm"
      wide
    >
      <div className="grid overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-soft-lg lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* CỘT TRÁI: NHẬP THÔNG TIN */}
        <div className="border-b border-neutral-200 bg-[#fffaf1] p-6 md:p-8 lg:border-b-0 lg:border-r flex flex-col justify-between">
          <div>
            <div className="mb-7 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#e8a84e] text-white">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
              </span>
              <div>
                <h2 className="text-xl font-bold text-charcoal-800">Thông tin gia chủ</h2>
                <p className="text-xs text-neutral-500">Tra cứu Bát Trạch & 24 Sơn hướng</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-700">
                  Năm sinh âm lịch <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <CalendarBlank className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={19} />
                  <input
                    type="number"
                    value={namSinh}
                    onChange={(e) => setNamSinh(e.target.value)}
                    required
                    min={1900}
                    max={NAM_HIEN_TAI}
                    placeholder="Ví dụ: 1995"
                    className="luxury-input h-12 pl-11"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-700">
                  Giới tính <span className="text-red-500">*</span>
                </label>
                <select
                  value={gioiTinh}
                  onChange={(e) => setGioiTinh(e.target.value as "Nam" | "Nữ")}
                  className="luxury-input h-12 px-3 bg-white"
                >
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-700">
                  Số độ hướng nhà <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="360"
                  value={degree}
                  onChange={(e) => {
                    let val = parseFloat(e.target.value);
                    if (isNaN(val)) val = 0;
                    setDegree(val);
                  }}
                  className="luxury-input h-12 px-4 text-center font-bold text-neutral-800"
                  placeholder="Nhập số độ"
                />
              </div>

            </div>
          </div>

        </div>

        {/* CỘT PHẢI: KẾT QUẢ & LA BÀN VIRTUAL */}
        <div className="p-6 md:p-8 lg:p-10 flex flex-col md:flex-row gap-8 items-start min-h-[460px]">
          {/* ĐĨA LA BÀN TƯƠNG TÁC */}
          <div className="w-full md:w-[280px] shrink-0 flex flex-col items-center space-y-3.5 select-none">
            {/* Nhãn trạng thái chế độ đo */}
            <div className="w-full text-center">
              {isCompassActive ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 animate-pulse border border-green-200">
                  <span className="w-2 h-2 rounded-full bg-green-600 animate-ping" />
                  Đo tự động qua điện thoại
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-neutral-50 text-neutral-600 border border-neutral-200">
                  <span className="w-2 h-2 rounded-full bg-neutral-400" />
                  Chế độ đo bằng tay
                </span>
              )}
            </div>

            <div
              ref={compassRef}
              onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
              onTouchStart={(e) => {
                if (e.touches[0]) {
                  handleStart(e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              className={`relative w-[280px] h-[280px] rounded-full bg-neutral-50 shadow-inner border flex items-center justify-center overflow-hidden transition-all ${
                isCompassActive
                  ? "border-green-400 shadow-[0_0_15px_rgba(74,222,128,0.15)] cursor-default"
                  : "border-neutral-200 cursor-grab active:cursor-grabbing"
              }`}
            >
              {/* Vòng chia độ bên ngoài */}
              <div className="absolute inset-2 rounded-full border border-neutral-300 border-dashed pointer-events-none" />

              {/* Trục định vị hướng nhà ở đỉnh */}
              <div className="absolute top-0 w-0.5 h-6 bg-red-600 z-20 flex flex-col items-center pointer-events-none">
                <span className="text-[8px] font-bold text-red-600 bg-white px-1 border border-red-200 rounded mt-5 whitespace-nowrap">
                  HƯỚNG NHÀ
                </span>
              </div>

              {/* Đĩa La bàn xoay */}
              <div
                className="w-full h-full relative z-10 pointer-events-none"
                style={{
                  transform: `rotate(${-degree}deg)`,
                  transition: isDragging.current ? "none" : "transform 0.2s ease-out",
                }}
              >
                <svg
                  viewBox="0 0 300 300"
                  className="w-full h-full drop-shadow-md"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="150" cy="150" r="140" className="fill-white stroke-neutral-200 stroke-[1.5]" />
                  <circle cx="150" cy="150" r="130" className="fill-white stroke-neutral-300 stroke-[1]" />

                  {/* 24 vạch sơn hướng */}
                  {Array.from({ length: 24 }).map((_, i) => {
                    const angle = i * 15;
                    return (
                      <line
                        key={i}
                        x1="150"
                        y1="15"
                        x2="150"
                        y2="23"
                        transform={`rotate(${angle} 150 150)`}
                        className={`${
                          i % 3 === 0
                            ? "stroke-neutral-800 stroke-[1.5]"
                            : "stroke-neutral-400 stroke-[0.8]"
                        }`}
                      />
                    );
                  })}

                  {/* Vạch chia độ nhỏ */}
                  {Array.from({ length: 72 }).map((_, i) => {
                    const angle = i * 5;
                    if (angle % 15 === 0) return null;
                    return (
                      <line
                        key={i}
                        x1="150"
                        y1="15"
                        x2="150"
                        y2="19"
                        transform={`rotate(${angle} 150 150)`}
                        className="stroke-neutral-300 stroke-[0.5]"
                      />
                    );
                  })}

                  <circle cx="150" cy="150" r="100" className="fill-none stroke-neutral-200 stroke-[0.8]" />
                  <circle cx="150" cy="150" r="70" className="fill-none stroke-neutral-200 stroke-[0.8]" />

                  {/* 24 Sơn hướng */}
                  {renderSonHuongTexts()}

                  {/* 8 hướng lớn */}
                  {render8HuongTexts()}

                  {/* Kim nam châm */}
                  <g transform="translate(150, 150)">
                    <polygon points="0,-45 7,-5 0,0" className="fill-blue-600" />
                    <polygon points="0,45 7,5 0,0" className="fill-red-600" />
                    <circle cx="0" cy="0" r="6" className="fill-neutral-800 stroke-white stroke-[1.5]" />
                  </g>
                </svg>
              </div>
            </div>

            {/* Nút đo cảm biến thiết bị nằm dưới la bàn */}
            <div className="w-full pt-1">
              {!isCompassActive ? (
                <button
                  type="button"
                  onClick={requestCompassPermission}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-charcoal-900 px-4 text-xs font-bold text-white transition-colors hover:bg-black"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"
                    />
                  </svg>
                  Đo hướng bằng điện thoại
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCompass}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-xs font-bold text-white transition-colors hover:bg-red-700"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 5.25v13.5m-7.5-13.5v13.5"
                    />
                  </svg>
                  Tạm dừng đo la bàn
                </button>
              )}
              {isCompassActive && (
                <p className="text-[11px] text-green-600 mt-2 text-center animate-pulse font-medium">
                  ● Đang đo hướng trực tiếp từ thiết bị...
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-green-800 leading-relaxed max-w-[270px] mt-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-4 h-4 text-green-700 shrink-0"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
              <p className="text-left text-[13px] font-semibold text-green-800">
                {isCompassActive
                  ? "Đang đo tự động qua cảm biến. Bấm dừng la bàn phía dưới để chuyển sang tự xoay bằng tay."
                  : "Chạm xoay trực tiếp trên đĩa la bàn hoặc nhập số độ để chỉnh hướng."}
              </p>
            </div>
          </div>

          {/* KẾT QUẢ PHÂN TÍCH CHI TIẾT */}
          <div className="flex-1 w-full space-y-6">
            {result ? (
              <div>
                <div className="mb-6 flex flex-col gap-3 border-b border-neutral-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase text-neutral-400">Hướng nhà: {result.soDo}</p>
                    <h2 className="text-lg font-extrabold text-charcoal-800 md:text-2xl leading-snug">
                      Cung {result.cungMenh} — <span className="whitespace-nowrap">{result.nhomMenh}</span>
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500">Sơn hướng: {result.huongNha}</p>
                  </div>
                  <span
                    className={`w-fit rounded-md px-3 py-2 text-sm font-bold whitespace-nowrap ${
                      result.danhGia === "TỐT"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {result.danhGia === "TỐT" ? "Hướng tốt: " : "Hướng xấu: "}
                    {result.saoBatTrach}
                  </span>
                </div>

                {/* Cảnh báo Giao khí / Đại không vong */}
                {result.canhBaoLechHuong && (
                  <div className="mb-5 p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 flex gap-3">
                    <WarningCircle className="mt-0.5 shrink-0 text-amber-700" size={20} weight="fill" />
                    <div>
                      <h4 className="text-sm font-bold text-amber-800">
                        Cảnh báo: Hướng nhà phạm Giao Khí / Đại Không Vong!
                      </h4>
                      <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                        Số độ hướng nhà ({result.soDo}) quá sát ranh giới giữa 2 hướng lớn (lệch $\le$ 2.5°). Điều này làm từ trường hỗn loạn, ảnh hưởng xấu tới sức khỏe và tài vận.
                      </p>
                    </div>
                  </div>
                )}

                {/* Chi tiết Ý nghĩa */}
                <div className="space-y-2 mb-5">
                  <p className="text-sm font-bold text-neutral-800">Ý nghĩa cát hung của sao {result.saoBatTrach}:</p>
                  <p className="text-sm text-neutral-500 leading-6 bg-neutral-50 p-4 rounded-lg border border-neutral-100">
                    {result.yNghia}
                  </p>
                </div>

                {/* Phương án Hóa Giải */}
                {result.hoaGiai && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-red-800">Phương án chế hóa cát hung:</p>
                    <p className="text-sm text-red-800/90 leading-6 bg-red-50/40 p-4 rounded-lg border border-red-100">
                      {result.hoaGiai}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-cream-100 text-[#c9a84c]">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                  </svg>
                </span>
                <h2 className="text-xl font-bold text-charcoal-800">Kết quả la bàn phong thủy</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
                  Nhập thông tin năm sinh, giới tính và hướng nhà để nhận kết quả phân tích Bát Trạch chi tiết.
                </p>
              </div>
            )}

            <div className="mt-7 flex gap-2.5 rounded-lg border border-amber-100 bg-amber-50/40 p-4 text-xs leading-5 text-amber-800">
              <Info className="mt-0.5 shrink-0 text-amber-700" size={18} weight="fill" />
              <p>
                <span className="font-bold">Lưu ý quan trọng:</span> Kết quả phân tích phong thủy chỉ mang tính chất chiêm nghiệm và tham khảo theo thuyết Bát Trạch Minh Cảnh. Dữ liệu đo đạc hoàn toàn bảo mật và chỉ được lưu trữ tạm thời trong phiên làm việc trên trình duyệt của bạn.
              </p>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
};

export default KetNoiTool;
