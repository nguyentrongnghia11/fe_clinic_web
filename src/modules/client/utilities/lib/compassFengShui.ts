// Thư viện tính toán Phong thủy La bàn Bát Trạch & 24 Sơn hướng

export type GioiTinh = "Nam" | "Nữ" | "nam" | "nu";

export interface FengShuiResult {
  cungMenh: string;
  nhomMenh: "Đông Tứ Mệnh" | "Tây Tứ Mệnh";
  huongNha: string; // VD: "Đông Nam - Sơn Tốn"
  soDo: string; // VD: "120.5°"
  danhGia: "TỐT" | "XẤU";
  saoBatTrach: string; // VD: "Sinh Khí", "Thiên Y"...
  yNghia: string;
  canhBaoLechHuong: boolean;
  hoaGiai: string;
}

export const CUNG_SO: Record<number, { nam: string; nu: string }> = {
  1: { nam: "Khảm", nu: "Khảm" },
  2: { nam: "Khôn", nu: "Khôn" },
  3: { nam: "Chấn", nu: "Chấn" },
  4: { nam: "Tốn", nu: "Tốn" },
  5: { nam: "Khôn", nu: "Cấn" }, // Nam ngũ trung hóa Khôn, Nữ ngũ trung hóa Cấn
  6: { nam: "Càn", nu: "Càn" },
  7: { nam: "Đoài", nu: "Đoài" },
  8: { nam: "Cấn", nu: "Cấn" },
  9: { nam: "Ly", nu: "Ly" },
};

export const BAT_TRACH_MAP: Record<string, Record<string, string>> = {
  "Càn": {
    "Tây Bắc": "Phục Vị",
    "Bắc": "Lục Sát",
    "Đông Bắc": "Thiên Y",
    "Đông": "Ngũ Quỷ",
    "Đông Nam": "Họa Hại",
    "Nam": "Tuyệt Mệnh",
    "Tây Nam": "Diên Niên",
    "Tây": "Sinh Khí",
  },
  "Khảm": {
    "Bắc": "Phục Vị",
    "Đông Bắc": "Ngũ Quỷ",
    "Đông": "Thiên Y",
    "Đông Nam": "Sinh Khí",
    "Nam": "Diên Niên",
    "Tây Nam": "Tuyệt Mệnh",
    "Tây": "Họa Hại",
    "Tây Bắc": "Lục Sát",
  },
  "Cấn": {
    "Đông Bắc": "Phục Vị",
    "Đông": "Lục Sát",
    "Đông Nam": "Tuyệt Mệnh",
    "Nam": "Họa Hại",
    "Tây Nam": "Sinh Khí",
    "Tây": "Diên Niên",
    "Tây Bắc": "Thiên Y",
    "Bắc": "Ngũ Quỷ",
  },
  "Chấn": {
    "Đông": "Phục Vị",
    "Đông Nam": "Diên Niên",
    "Nam": "Sinh Khí",
    "Tây Nam": "Họa Hại",
    "Tây": "Tuyệt Mệnh",
    "Tây Bắc": "Ngũ Quỷ",
    "Bắc": "Thiên Y",
    "Đông Bắc": "Lục Sát",
  },
  "Tốn": {
    "Đông Nam": "Phục Vị",
    "Nam": "Thiên Y",
    "Tây Nam": "Ngũ Quỷ",
    "Tây": "Lục Sát",
    "Tây Bắc": "Họa Hại",
    "Bắc": "Sinh Khí",
    "Đông Bắc": "Tuyệt Mệnh",
    "Đông": "Diên Niên",
  },
  "Ly": {
    "Nam": "Phục Vị",
    "Tây Nam": "Lục Sát",
    "Tây": "Ngũ Quỷ",
    "Tây Bắc": "Tuyệt Mệnh",
    "Bắc": "Diên Niên",
    "Đông Bắc": "Họa Hại",
    "Đông": "Sinh Khí",
    "Đông Nam": "Thiên Y",
  },
  "Khôn": {
    "Tây Nam": "Phục Vị",
    "Tây": "Thiên Y",
    "Tây Bắc": "Diên Niên",
    "Bắc": "Tuyệt Mệnh",
    "Đông Bắc": "Sinh Khí",
    "Đông": "Họa Hại",
    "Đông Nam": "Ngũ Quỷ",
    "Nam": "Lục Sát",
  },
  "Đoài": {
    "Tây": "Phục Vị",
    "Tây Bắc": "Sinh Khí",
    "Bắc": "Họa Hại",
    "Đông Bắc": "Diên Niên",
    "Đông": "Tuyệt Mệnh",
    "Đông Nam": "Lục Sát",
    "Nam": "Ngũ Quỷ",
    "Tây Nam": "Thiên Y",
  },
};

export const SAO_DETAILS: Record<string, { danhGia: "TỐT" | "XẤU"; yNghia: string }> = {
  "Sinh Khí": {
    danhGia: "TỐT",
    yNghia: "Cung cát lợi nhất trong Bát Trạch, thuộc sao Tham Lang. Chủ về sự sinh sôi, phát triển, mang lại tài lộc dồi dào, danh tiếng vang xa, công danh thăng tiến và gia đạo thịnh vượng.",
  },
  "Thiên Y": {
    danhGia: "TỐT",
    yNghia: "Cung cát lành chủ về sức khỏe và sự trường thọ, thuộc sao Cự Môn. Giúp gia đạo bình an, hóa giải bệnh tật, tinh thần minh mẫn, luôn được quý nhân phù trợ và gặp nhiều may mắn.",
  },
  "Diên Niên": {
    danhGia: "TỐT",
    yNghia: "Cung hòa hợp và vững bền, thuộc sao Vũ Khúc. Rất tốt cho các mối quan hệ tình cảm, vợ chồng hạnh phúc, quan hệ xã giao hài hòa, tài lộc ổn định và gia tăng tuổi thọ.",
  },
  "Phục Vị": {
    danhGia: "TỐT",
    yNghia: "Cung bình yên và củng cố bản thân, thuộc sao Tả Phù. Mang lại sự an lành, củng cố tinh thần, hỗ trợ tốt cho việc học hành, thi cử đỗ đạt, gia đạo ít biến cố, tâm tính hòa nhã.",
  },
  "Tuyệt Mệnh": {
    danhGia: "XẤU",
    yNghia: "Cực kỳ hung hại, thuộc sao Phá Quân. Chủ về sự hao tổn lớn về sức khỏe và nhân khẩu, dễ gặp tai ương bất ngờ, bệnh tật hiểm nghèo, tiền của tiêu tán và gia đạo chịu nhiều tổn thương.",
  },
  "Ngũ Quỷ": {
    danhGia: "XẤU",
    yNghia: "Cung hung thuộc sao Liêm Trinh. Chủ về sự tranh chấp, thị phi, dễ gặp tai họa bất ngờ, bị tiểu nhân quấy phá, hao tổn tiền bạc, mất trộm và gia đạo lục đục không yên.",
  },
  "Lục Sát": {
    danhGia: "XẤU",
    yNghia: "Cung hung thuộc sao Văn Khúc. Dễ vướng vào tranh chấp pháp lý, kiện tụng, mang tiếng thị phi, tình duyên trắc trở, gia đạo bất hòa, thường xuyên cãi vã và công việc kinh doanh trì trệ.",
  },
  "Họa Hại": {
    danhGia: "XẤU",
    yNghia: "Cung hung thuộc sao Lộc Tồn. Chủ về những chuyện không may mắn dai dẳng, bị tiểu nhân gièm pha, nội bộ bất hòa, dễ hao tài tốn của và mệt mỏi về mặt tinh thần.",
  },
};

export interface SonHuongInfo {
  huongLon: string;
  sonHuong: string;
}

export const SON_HUONGS: SonHuongInfo[] = [
  { huongLon: "Bắc", sonHuong: "Nhâm" },
  { huongLon: "Bắc", sonHuong: "Tý" },
  { huongLon: "Bắc", sonHuong: "Quý" },
  { huongLon: "Đông Bắc", sonHuong: "Sửu" },
  { huongLon: "Đông Bắc", sonHuong: "Cấn" },
  { huongLon: "Đông Bắc", sonHuong: "Dần" },
  { huongLon: "Đông", sonHuong: "Giáp" },
  { huongLon: "Đông", sonHuong: "Mão" },
  { huongLon: "Đông", sonHuong: "Ất" },
  { huongLon: "Đông Nam", sonHuong: "Thìn" },
  { huongLon: "Đông Nam", sonHuong: "Tốn" },
  { huongLon: "Đông Nam", sonHuong: "Tị" },
  { huongLon: "Nam", sonHuong: "Bính" },
  { huongLon: "Nam", sonHuong: "Ngọ" },
  { huongLon: "Nam", sonHuong: "Đinh" },
  { huongLon: "Tây Nam", sonHuong: "Mùi" },
  { huongLon: "Tây Nam", sonHuong: "Khôn" },
  { huongLon: "Tây Nam", sonHuong: "Thân" },
  { huongLon: "Tây", sonHuong: "Canh" },
  { huongLon: "Tây", sonHuong: "Dậu" },
  { huongLon: "Tây", sonHuong: "Tân" },
  { huongLon: "Tây Bắc", sonHuong: "Tuất" },
  { huongLon: "Tây Bắc", sonHuong: "Càn" },
  { huongLon: "Tây Bắc", sonHuong: "Hợi" },
];

const rutGon = (so: number): number => {
  const tong = String(so)
    .split("")
    .reduce((sum, chuSo) => sum + Number(chuSo), 0);
  return tong > 9 ? rutGon(tong) : tong;
};

export const getCungMenhInfo = (namSinh: number, gioiTinh: GioiTinh) => {
  const gt = gioiTinh.toLowerCase() === "nu" || gioiTinh === "Nữ" ? "nu" : "nam";
  const soCanBan = rutGon(namSinh);
  const soCungTho = gt === "nam" ? 11 - soCanBan : 4 + soCanBan;
  const soCung = ((soCungTho - 1) % 9) + 1;
  const cung = CUNG_SO[soCung][gt];
  const nhomDongTu = ["Khảm", "Ly", "Chấn", "Tốn"].includes(cung);
  return {
    cungMenh: cung,
    nhomMenh: (nhomDongTu ? "Đông Tứ Mệnh" : "Tây Tứ Mệnh") as "Đông Tứ Mệnh" | "Tây Tứ Mệnh",
  };
};

export const checkCanhBaoLechHuong = (degree: number): boolean => {
  const normDegree = ((degree % 360) + 360) % 360;
  // Trục ranh giới giữa 8 hướng lớn
  const boundaries = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
  for (const b of boundaries) {
    let diff = Math.abs(normDegree - b);
    if (diff > 180) {
      diff = 360 - diff;
    }
    if (diff <= 2.5) {
      return true;
    }
  }
  return false;
};

export const getHuongTheoCungSao = (cungMenh: string, targetSao: string): string => {
  const mapping = BAT_TRACH_MAP[cungMenh];
  if (!mapping) return "";
  for (const huong of Object.keys(mapping)) {
    if (mapping[huong] === targetSao) {
      return huong;
    }
  }
  return "";
};

export const getHoaGiai = (cungMenh: string, saoBatTrach: string): string => {
  const details = SAO_DETAILS[saoBatTrach];
  if (!details || details.danhGia === "TỐT") {
    return "";
  }

  const huongThienY = getHuongTheoCungSao(cungMenh, "Thiên Y");
  const huongSinhKhi = getHuongTheoCungSao(cungMenh, "Sinh Khí");
  const huongDienNien = getHuongTheoCungSao(cungMenh, "Diên Niên");
  const huongPhucVi = getHuongTheoCungSao(cungMenh, "Phục Vị");

  if (saoBatTrach === "Tuyệt Mệnh") {
    return `Đặt bếp quay về hướng ${huongThienY} (Thiên Y) để chế hóa Tuyệt Mệnh. Bàn thờ quay về hướng ${huongSinhKhi} (Sinh Khí) hoặc ${huongThienY} (Thiên Y) để cầu an lành, bảo vệ gia đạo.`;
  }
  if (saoBatTrach === "Ngũ Quỷ") {
    return `Đặt bếp quay về hướng ${huongSinhKhi} (Sinh Khí) để chế hóa Ngũ Quỷ. Bàn thờ quay về hướng ${huongDienNien} (Diên Niên) hoặc ${huongSinhKhi} (Sinh Khí) để trừ tà khí, hóa giải thị phi, kiện tụng.`;
  }
  if (saoBatTrach === "Lục Sát") {
    return `Đặt bếp quay về hướng ${huongDienNien} (Diên Niên) để chế hóa Lục Sát. Bàn thờ quay về hướng ${huongPhucVi} (Phục Vị) hoặc ${huongThienY} (Thiên Y) giúp cải thiện hòa khí, xoa dịu mâu thuẫn gia đình.`;
  }
  if (saoBatTrach === "Họa Hại") {
    return `Đặt bếp quay về hướng ${huongPhucVi} (Phục Vị) để chế hóa Họa Hại. Bàn thờ quay về hướng ${huongDienNien} (Diên Niên) hoặc ${huongPhucVi} (Phục Vị) giúp thu hút tài lộc, ngăn chặn tiểu nhân và thị phi.`;
  }
  return "";
};

export const analyzeFengShui = (
  namSinh: number,
  gioiTinh: GioiTinh,
  degree: number
): FengShuiResult => {
  const { cungMenh, nhomMenh } = getCungMenhInfo(namSinh, gioiTinh);

  const normDegree = ((degree % 360) + 360) % 360;
  // Dịch chuyển 22.5 độ để sơn hướng Nhâm (337.5 -> 352.5) rơi vào index 0
  const shiftedDegree = (normDegree + 22.5) % 360;
  const idx = Math.floor(shiftedDegree / 15);
  const sh = SON_HUONGS[idx];

  const huongLon = sh.huongLon;
  const sonHuong = sh.sonHuong;
  const huongNha = `${huongLon} - Sơn ${sonHuong}`;

  const roundedDegree = Math.round(normDegree * 10) / 10;
  const soDo = `${roundedDegree}°`;

  const mapping = BAT_TRACH_MAP[cungMenh];
  const saoBatTrach = mapping ? mapping[huongLon] : "Phục Vị";

  const details = SAO_DETAILS[saoBatTrach] || {
    danhGia: "TỐT",
    yNghia: "Bình thường không xấu.",
  };

  const danhGia = details.danhGia;
  const yNghia = details.yNghia;
  const canhBaoLechHuong = checkCanhBaoLechHuong(normDegree);
  const hoaGiai = getHoaGiai(cungMenh, saoBatTrach);

  return {
    cungMenh,
    nhomMenh,
    huongNha,
    soDo,
    danhGia,
    saoBatTrach,
    yNghia,
    canhBaoLechHuong,
    hoaGiai,
  };
};
