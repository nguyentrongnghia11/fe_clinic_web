// Thuật toán dân gian xem tuổi xây nhà: Kim Lâu, Hoang Ốc, Tam Tai.
// Tính theo năm dương lịch (tuổi mụ = năm xây - năm sinh + 1), kết quả mang tính tham khảo.

const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

const KIM_LAU_LABELS: Record<number, string> = {
  1: "Kim Lâu Thân (hại bản thân)",
  3: "Kim Lâu Thê (hại vợ/chồng)",
  6: "Kim Lâu Tử (hại con cái)",
  8: "Kim Lâu Lục Súc (hại vật nuôi, kinh tế)",
};

const HOANG_OC_CUNG = [
  { ten: "Nhất Cát", tot: true, yNghia: "Tốt - làm nhà gặp nhiều may mắn, thuận lợi" },
  { ten: "Nhì Nghi", tot: true, yNghia: "Tốt - nhà cửa hưng vượng, giàu có" },
  { ten: "Tam Địa Sát", tot: false, yNghia: "Xấu - dễ gặp tai ương, bệnh tật" },
  { ten: "Tứ Tấn Tài", tot: true, yNghia: "Tốt - phúc lộc dồi dào, tiền của đi lên" },
  { ten: "Ngũ Thọ Tử", tot: false, yNghia: "Xấu - chia lìa, hao người hao của" },
  { ten: "Lục Hoang Ốc", tot: false, yNghia: "Xấu - cơ nghiệp khó thành, nhà cửa lụi bại" },
];

// Nhóm tam hợp tuổi -> các năm (chi) bị tam tai
const TAM_TAI: { nhom: number[]; nam: number[] }[] = [
  { nhom: [8, 0, 4], nam: [2, 3, 4] }, // Thân Tý Thìn -> Dần Mão Thìn
  { nhom: [2, 6, 10], nam: [8, 9, 10] }, // Dần Ngọ Tuất -> Thân Dậu Tuất
  { nhom: [11, 3, 7], nam: [5, 6, 7] }, // Hợi Mão Mùi -> Tỵ Ngọ Mùi
  { nhom: [5, 9, 1], nam: [11, 0, 1] }, // Tỵ Dậu Sửu -> Hợi Tý Sửu
];

export const canChiCuaNam = (nam: number): string =>
  `${CAN[(nam - 4) % 10]} ${CHI[(nam - 4) % 12]}`;

export interface KetQuaXemTuoi {
  tuoiMu: number;
  canChiNamSinh: string;
  canChiNamXay: string;
  kimLau: { pham: boolean; moTa: string };
  hoangOc: { pham: boolean; cung: string; moTa: string };
  tamTai: { pham: boolean; moTa: string };
  tot: boolean;
}

const xetKimLau = (tuoiMu: number) => {
  const du = tuoiMu % 9;
  const pham = du === 1 || du === 3 || du === 6 || du === 8;
  return {
    pham,
    moTa: pham ? `Phạm ${KIM_LAU_LABELS[du]}` : "Không phạm Kim Lâu",
  };
};

const xetHoangOc = (tuoiMu: number) => {
  const chuc = Math.floor(tuoiMu / 10);
  const donVi = tuoiMu % 10;
  const viTri = tuoiMu < 10 ? (tuoiMu + 5) % 6 : (chuc - 1 + donVi) % 6;
  const cung = HOANG_OC_CUNG[viTri];
  return {
    pham: !cung.tot,
    cung: cung.ten,
    moTa: `${cung.ten}: ${cung.yNghia}`,
  };
};

const xetTamTai = (namSinh: number, namXay: number) => {
  const chiSinh = (namSinh - 4) % 12;
  const chiXay = (namXay - 4) % 12;
  const nhom = TAM_TAI.find((g) => g.nhom.includes(chiSinh));
  const pham = !!nhom && nhom.nam.includes(chiXay);
  return {
    pham,
    moTa: pham
      ? `Năm ${canChiCuaNam(namXay)} thuộc hạn Tam Tai của tuổi ${CHI[chiSinh]}`
      : "Không phạm Tam Tai",
  };
};

export const xemTuoiXayNha = (namSinh: number, namXay: number): KetQuaXemTuoi => {
  const tuoiMu = namXay - namSinh + 1;
  const kimLau = xetKimLau(tuoiMu);
  const hoangOc = xetHoangOc(tuoiMu);
  const tamTai = xetTamTai(namSinh, namXay);
  return {
    tuoiMu,
    canChiNamSinh: canChiCuaNam(namSinh),
    canChiNamXay: canChiCuaNam(namXay),
    kimLau,
    hoangOc,
    tamTai,
    tot: !kimLau.pham && !hoangOc.pham && !tamTai.pham,
  };
};

export const goiYNamDep = (namSinh: number, tuNam: number, soNam = 10): number[] =>
  Array.from({ length: soNam }, (_, i) => tuNam + i).filter(
    (nam) => xemTuoiXayNha(namSinh, nam).tot,
  );
