// Tra cứu cung phi bát trạch theo năm sinh + giới tính (tính theo năm dương lịch,
// người sinh tháng 1-2 đầu năm âm lịch nên tự trừ 1 năm). Kết quả mang tính tham khảo.

export type GioiTinh = "nam" | "nu";

export interface HuongTot {
  huong: string;
  ten: string;
  yNghia: string;
}

export interface CungPhi {
  cung: string;
  nhom: "Đông tứ mệnh" | "Tây tứ mệnh";
  nguHanh: string;
  huongTot: HuongTot[];
  huongXau: string[];
  mauHop: string[];
  mauKy: string[];
}

const CUNG_SO: Record<number, { nam: string; nu: string }> = {
  1: { nam: "Khảm", nu: "Khảm" },
  2: { nam: "Khôn", nu: "Khôn" },
  3: { nam: "Chấn", nu: "Chấn" },
  4: { nam: "Tốn", nu: "Tốn" },
  5: { nam: "Khôn", nu: "Cấn" },
  6: { nam: "Càn", nu: "Càn" },
  7: { nam: "Đoài", nu: "Đoài" },
  8: { nam: "Cấn", nu: "Cấn" },
  9: { nam: "Ly", nu: "Ly" },
};

const HUONG_TOT: Record<string, [string, string, string, string]> = {
  // [Sinh Khí, Thiên Y, Diên Niên, Phục Vị]
  "Khảm": ["Đông Nam", "Đông", "Nam", "Bắc"],
  "Ly": ["Đông", "Đông Nam", "Bắc", "Nam"],
  "Chấn": ["Nam", "Bắc", "Đông Nam", "Đông"],
  "Tốn": ["Bắc", "Nam", "Đông", "Đông Nam"],
  "Càn": ["Tây", "Đông Bắc", "Tây Nam", "Tây Bắc"],
  "Khôn": ["Đông Bắc", "Tây", "Tây Bắc", "Tây Nam"],
  "Cấn": ["Tây Nam", "Tây Bắc", "Tây", "Đông Bắc"],
  "Đoài": ["Tây Bắc", "Tây Nam", "Đông Bắc", "Tây"],
};

const TEN_HUONG_TOT: [string, string, string, string] = ["Sinh Khí", "Thiên Y", "Diên Niên", "Phục Vị"];
const Y_NGHIA_HUONG: [string, string, string, string] = [
  "Tài lộc, danh tiếng, thăng tiến",
  "Sức khỏe, trường thọ, quý nhân",
  "Gia đạo êm ấm, bền vững",
  "Bình yên, củng cố bản thân",
];

const TAT_CA_HUONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];

const NGU_HANH_CUNG: Record<string, string> = {
  "Khảm": "Thủy", "Ly": "Hỏa", "Chấn": "Mộc", "Tốn": "Mộc",
  "Càn": "Kim", "Đoài": "Kim", "Khôn": "Thổ", "Cấn": "Thổ",
};

const MAU_SAC: Record<string, { hop: string[]; ky: string[] }> = {
  "Thủy": { hop: ["Xanh dương", "Đen", "Trắng", "Xám bạc"], ky: ["Vàng đất", "Nâu"] },
  "Hỏa": { hop: ["Đỏ", "Cam", "Tím", "Xanh lá"], ky: ["Xanh dương", "Đen"] },
  "Mộc": { hop: ["Xanh lá", "Xanh dương", "Đen"], ky: ["Trắng", "Xám bạc"] },
  "Kim": { hop: ["Trắng", "Xám bạc", "Vàng đất", "Nâu"], ky: ["Đỏ", "Cam", "Tím"] },
  "Thổ": { hop: ["Vàng đất", "Nâu", "Đỏ", "Cam"], ky: ["Xanh lá"] },
};

const rutGon = (so: number): number => {
  const tong = String(so).split("").reduce((sum, chuSo) => sum + Number(chuSo), 0);
  return tong > 9 ? rutGon(tong) : tong;
};

export const traCuuCungPhi = (namSinh: number, gioiTinh: GioiTinh): CungPhi => {
  const soCanBan = rutGon(namSinh);
  const soCungTho = gioiTinh === "nam" ? 11 - soCanBan : 4 + soCanBan;
  const soCung = ((soCungTho - 1) % 9) + 1;
  const cung = CUNG_SO[soCung][gioiTinh];

  const dsHuongTot = HUONG_TOT[cung];
  const huongTot = dsHuongTot.map((huong, i) => ({
    huong,
    ten: TEN_HUONG_TOT[i],
    yNghia: Y_NGHIA_HUONG[i],
  }));
  const huongXau = TAT_CA_HUONG.filter((huong) => !dsHuongTot.includes(huong));
  const nguHanh = NGU_HANH_CUNG[cung];
  const nhomDongTu = ["Khảm", "Ly", "Chấn", "Tốn"].includes(cung);

  return {
    cung,
    nhom: nhomDongTu ? "Đông tứ mệnh" : "Tây tứ mệnh",
    nguHanh,
    huongTot,
    huongXau,
    mauHop: MAU_SAC[nguHanh].hop,
    mauKy: MAU_SAC[nguHanh].ky,
  };
};
