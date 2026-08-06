// Tính lịch trả góp khoản vay theo 2 phương thức phổ biến tại ngân hàng VN.

export interface KyTraGop {
  ky: number;
  tienGoc: number;
  tienLai: number;
  tongTra: number;
  duNoConLai: number;
}

export interface KetQuaLaiSuat {
  traKyDau: number;
  traHangKy: number | null; // null với phương thức gốc đều (mỗi kỳ khác nhau)
  tongLai: number;
  tongTra: number;
  lich: KyTraGop[];
}

// Dư nợ giảm dần, gốc chia đều mỗi tháng
export const tinhGocDeu = (tienVay: number, laiNamPercent: number, soThang: number): KetQuaLaiSuat => {
  const laiThang = laiNamPercent / 100 / 12;
  const gocMoiKy = tienVay / soThang;

  const lich = Array.from({ length: soThang }, (_, i) => {
    const duNoDauKy = tienVay - gocMoiKy * i;
    const tienLai = duNoDauKy * laiThang;
    return {
      ky: i + 1,
      tienGoc: gocMoiKy,
      tienLai,
      tongTra: gocMoiKy + tienLai,
      duNoConLai: Math.max(duNoDauKy - gocMoiKy, 0),
    };
  });

  const tongLai = lich.reduce((sum, ky) => sum + ky.tienLai, 0);
  return {
    traKyDau: lich[0]?.tongTra ?? 0,
    traHangKy: null,
    tongLai,
    tongTra: tienVay + tongLai,
    lich,
  };
};

// Niên kim cố định (annuity): trả đều hàng tháng
export const tinhNienKim = (tienVay: number, laiNamPercent: number, soThang: number): KetQuaLaiSuat => {
  const laiThang = laiNamPercent / 100 / 12;
  const traHangKy =
    laiThang === 0
      ? tienVay / soThang
      : (tienVay * laiThang) / (1 - Math.pow(1 + laiThang, -soThang));

  const lichKetQua: KyTraGop[] = [];
  let duNo = tienVay;
  for (let i = 0; i < soThang; i++) {
    const tienLai = duNo * laiThang;
    const tienGoc = traHangKy - tienLai;
    duNo = Math.max(duNo - tienGoc, 0);
    lichKetQua.push({
      ky: i + 1,
      tienGoc,
      tienLai,
      tongTra: traHangKy,
      duNoConLai: duNo,
    });
  }

  const tongTra = traHangKy * soThang;
  return {
    traKyDau: traHangKy,
    traHangKy,
    tongLai: tongTra - tienVay,
    tongTra,
    lich: lichKetQua,
  };
};

export const dinhDangTien = (so: number): string =>
  new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(Math.round(so));
