// Thư viện tính toán ngân sách mua nhà phù hợp dựa trên năng lực tài chính

export interface BudgetResult {
  M_max: number;          // Khoản trả nợ gốc + lãi tháng đầu tiên tối đa
  V_max: number;          // Khoản vay ngân hàng tối đa (tính theo Dư nợ giảm dần, tháng đầu làm giới hạn)
  P_max: number;          // Giá trị căn nhà tối đa có thể mua
  phanTramTuCo: number;   // % Vốn tự có / Giá trị nhà
  phanTramVay: number;    // % Tiền vay ngân hàng / Giá trị nhà (LTV)
  soTienConLai: number;   // Thu nhập tích lũy còn dư hàng tháng sau khi trả nợ
  safetyLevel: "high" | "medium" | "low"; // Đánh giá mức độ an toàn của tỷ lệ vốn tự có
}

export const tinhNganSachMuaNha = (
  vonTuCo: number,
  thuNhapThang: number,
  chiTieuThang: number,
  laiSuatNam: number,
  thoiHanVayNam: number,
  tyLeTraNo: number, // Tỷ lệ thu nhập còn lại dành để trả nợ (%)
  phuongThucTra: "giamDan" | "deu" = "giamDan"
): BudgetResult => {
  const n = thoiHanVayNam * 12;
  const r = (laiSuatNam / 100) / 12; // Lãi suất tháng

  // Thu nhập thặng dư hàng tháng
  const thuNhapDu = Math.max(0, thuNhapThang - chiTieuThang);

  // Khoản tiền trả nợ tối đa có thể trích ra mỗi tháng (M_max)
  const M_max = Math.round(thuNhapDu * (tyLeTraNo / 100));

  // Tính khoản vay tối đa ngân hàng cấp (V_max)
  let V_max = 0;
  if (M_max > 0) {
    if (phuongThucTra === "giamDan") {
      // Dư nợ giảm dần (Gốc cố định, lãi giảm dần, lấy tháng đầu làm giới hạn)
      // Ở tháng đầu tiên (tháng trả cao nhất): Khoản trả = (V_max / n) + (V_max * r) = M_max
      // => V_max = M_max / ((1 / n) + r)
      const heSoVay = (1 / n) + r;
      if (heSoVay > 0) {
        V_max = Math.round(M_max / heSoVay);
      }
    } else {
      // Dư nợ ban đầu / Niên kim (Gốc + Lãi trả đều bằng nhau hàng tháng)
      // M_max = V_max * [ r * (1 + r)^n ] / [ (1 + r)^n - 1 ]
      // => V_max = M_max * [ (1 + r)^n - 1 ] / [ r * (1 + r)^n ]
      // hay: V_max = M_max * (1 - (1 + r)^(-n)) / r
      if (r > 0) {
        V_max = Math.round(M_max * (1 - Math.pow(1 + r, -n)) / r);
      } else {
        V_max = Math.round(M_max * n);
      }
    }
  }

  // Giá trị căn nhà tối đa có thể mua (P_max)
  const P_max = vonTuCo + V_max;

  // Tính tỷ lệ % vốn tự có và vay ngân hàng
  let phanTramTuCo = 0;
  let phanTramVay = 0;
  if (P_max > 0) {
    phanTramTuCo = Math.round((vonTuCo / P_max) * 1000) / 10;
    phanTramVay = Math.round((V_max / P_max) * 1000) / 10;
  }

  // Thu nhập còn dư thực tế hàng tháng sau khi trả nợ
  const soTienConLai = Math.max(0, thuNhapThang - chiTieuThang - M_max);

  // Đánh giá mức độ an toàn dựa trên tỷ lệ vốn tự có / giá trị căn nhà (P_max)
  let safetyLevel: "high" | "medium" | "low" = "low";
  if (P_max > 0) {
    const tiLeTuCo = vonTuCo / P_max;
    if (tiLeTuCo > 0.5) {
      safetyLevel = "high"; // Vốn tự có > 50%
    } else if (tiLeTuCo >= 0.3) {
      safetyLevel = "medium"; // Vốn tự có từ 30% - 50%
    } else {
      safetyLevel = "low"; // Vốn tự có < 30%
    }
  }

  return {
    M_max,
    V_max,
    P_max,
    phanTramTuCo,
    phanTramVay,
    soTienConLai,
    safetyLevel,
  };
};
