// Ước tính chi phí xây nhà theo diện tích sàn quy đổi x đơn giá trọn gói.
// Con số tham khảo mặt bằng giá 2026, sai số thực tế ±10-15%.

export interface GoiXayDung {
  id: string;
  ten: string;
  donGia: number; // đ/m2 sàn
  moTa: string;
}

export const GOI_XAY_DUNG: GoiXayDung[] = [
  { id: "phan-tho", ten: "Phần thô + nhân công", donGia: 3800000, moTa: "Kết cấu, xây tô, điện nước âm" },
  { id: "tron-goi-trung-binh", ten: "Trọn gói - trung bình", donGia: 5500000, moTa: "Vật tư hoàn thiện phổ thông" },
  { id: "tron-goi-kha", ten: "Trọn gói - khá", donGia: 6800000, moTa: "Vật tư hoàn thiện tầm trung" },
  { id: "tron-goi-cao-cap", ten: "Trọn gói - cao cấp", donGia: 8500000, moTa: "Vật tư hoàn thiện cao cấp" },
];

export interface ThongSoXayNha {
  dienTichSan: number; // m2 một sàn
  soTang: number;
  coMong: boolean; // móng ~50% diện tích một sàn
  coMai: boolean; // mái ~50% diện tích một sàn
  coSanThuong: boolean; // sân thượng ~30%
  donGia: number;
}

export interface KetQuaChiPhi {
  dienTichQuyDoi: number;
  chiPhiDuKien: number;
  khoangDuoi: number;
  khoangTren: number;
}

const HE_SO_MONG = 0.5;
const HE_SO_MAI = 0.5;
const HE_SO_SAN_THUONG = 0.3;

export const uocTinhChiPhi = (thongSo: ThongSoXayNha): KetQuaChiPhi => {
  const { dienTichSan, soTang, coMong, coMai, coSanThuong, donGia } = thongSo;
  const heSoPhu =
    (coMong ? HE_SO_MONG : 0) + (coMai ? HE_SO_MAI : 0) + (coSanThuong ? HE_SO_SAN_THUONG : 0);
  const dienTichQuyDoi = dienTichSan * (soTang + heSoPhu);
  const chiPhiDuKien = dienTichQuyDoi * donGia;
  return {
    dienTichQuyDoi,
    chiPhiDuKien,
    khoangDuoi: chiPhiDuKien * 0.9,
    khoangTren: chiPhiDuKien * 1.15,
  };
};
