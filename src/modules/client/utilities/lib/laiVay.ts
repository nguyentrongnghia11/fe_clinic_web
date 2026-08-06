// Thư viện tính toán lịch trả nợ lãi vay mua nhà

export interface PayMonthInfo {
  ky: number;           // Tháng thứ t
  duNoDauKy: number;    // Dư nợ đầu kỳ
  tienGoc: number;      // Tiền gốc trả hàng tháng
  tienLai: number;      // Tiền lãi trả hàng tháng
  tongTra: number;      // Tổng số tiền trả hàng tháng (Gốc + Lãi)
  duNoCuoiKy: number;   // Dư nợ cuối kỳ
}

export interface CalculationResult {
  lichTraNo: PayMonthInfo[];
  tongTienGoc: number;
  tongTienLai: number;
  tongGocLai: number;
  traThangDau: number;
}

export type PhuongThucTra = "giamDan" | "banDau";

export const tinhLaiVay = (
  tongTienVay: number,
  thoiHanVay: number, // Số năm hoặc số tháng
  donViThoiHan: "nam" | "thang",
  laiSuatNam: number, // Lãi suất % / năm
  phuongThuc: PhuongThucTra
): CalculationResult => {
  const N = donViThoiHan === "nam" ? thoiHanVay * 12 : thoiHanVay;
  const r = (laiSuatNam / 100) / 12; // Lãi suất theo tháng

  const lichTraNo: PayMonthInfo[] = [];
  let tongTienLai = 0;
  let duNo = tongTienVay;

  const tienGocMoiThang = Math.round(tongTienVay / N);

  if (phuongThuc === "giamDan") {
    // TH1: Dư nợ giảm dần (Gốc cố định, lãi giảm dần)
    for (let t = 1; t <= N; t++) {
      const duNoDauKy = duNo;
      
      // Tính gốc hàng tháng, tháng cuối bằng số dư nợ còn lại để triệt tiêu hết
      let tienGoc = tienGocMoiThang;
      if (t === N) {
        tienGoc = duNoDauKy;
      }

      const tienLai = Math.round(duNoDauKy * r);
      const tongTra = tienGoc + tienLai;
      const duNoCuoiKy = Math.max(0, duNoDauKy - tienGoc);

      lichTraNo.push({
        ky: t,
        duNoDauKy,
        tienGoc,
        tienLai,
        tongTra,
        duNoCuoiKy,
      });

      tongTienLai += tienLai;
      duNo = duNoCuoiKy;
    }
  } else {
    // TH2: Dư nợ ban đầu (Gốc + Lãi cố định hàng tháng)
    const tienLaiCoDinh = Math.round(tongTienVay * r);

    for (let t = 1; t <= N; t++) {
      const duNoDauKy = duNo;

      let tienGoc = tienGocMoiThang;
      if (t === N) {
        tienGoc = duNoDauKy;
      }

      const tienLai = tienLaiCoDinh;
      const tongTra = tienGoc + tienLai;
      const duNoCuoiKy = Math.max(0, duNoDauKy - tienGoc);

      lichTraNo.push({
        ky: t,
        duNoDauKy,
        tienGoc,
        tienLai,
        tongTra,
        duNoCuoiKy,
      });

      tongTienLai += tienLai;
      duNo = duNoCuoiKy;
    }
  }

  const tongGocLai = tongTienVay + tongTienLai;
  const traThangDau = lichTraNo.length > 0 ? lichTraNo[0].tongTra : 0;

  return {
    lichTraNo,
    tongTienGoc: tongTienVay,
    tongTienLai,
    tongGocLai,
    traThangDau,
  };
};
