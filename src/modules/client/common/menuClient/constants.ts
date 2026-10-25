export const NAV_LINKS = [
  { label: "Đội ngũ Bác sĩ", href: "/bac-si" },
  { label: "Quy trình & Hướng dẫn", href: "/huong-dan" },
  { label: "Tin tức", href: "/tin-tuc" },
];

export const SERVICE_GROUPS = [
  {
    number: 1,
    label: 'Hình thức đặt khám',
    items: [
      { label: 'Đặt khám theo chuyên khoa', href: '/dat-lich?type=specialty' },
      { label: 'Khám cùng bác sĩ', href: '/dat-lich?type=doctor' },
      { label: 'Khám gia đình', href: '/dat-lich?type=family' },
      { label: 'Bác sĩ tư vấn trực tuyến', href: '/bac-si?type=online-consultation' },
      { label: 'Đặt khám ngoài giờ', href: '/dat-lich?type=after-hours' },
    ],
  },
  {
    number: 2,
    label: 'Gói khám sức khỏe',
    items: [
      { label: 'Gói khám tổng quát', href: '/dich-vu' },
      { label: 'Gói tầm soát chuyên sâu', href: '/dich-vu' },
    ],
  },
  {
    number: 3,
    label: 'Hồ sơ & Trực tuyến',
    items: [
      { label: 'Lịch hẹn & Mã QR vé', href: '/profile/appointments' },
      { label: 'Hồ sơ sức khỏe cá nhân', href: '/profile/records' },
      { label: 'Lịch sử thanh toán', href: '/profile/transactions' },
    ],
  },
] as const;
