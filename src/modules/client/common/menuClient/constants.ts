export const NAV_LINKS = [
  { label: "Đội ngũ Bác sĩ", href: "/bac-si" },
  { label: "Quy trình & Hướng dẫn", href: "/huong-dan" },
  { label: "Tin tức & Y học", href: "/tin-tuc" },
];

export const SERVICE_GROUPS = [
  {
    number: 1,
    label: 'Đặt lịch khám bệnh',
    items: [
      { label: 'Đặt khám tại cơ sở', href: '/dat-lich?type=facility' },
      { label: 'Đặt khám chuyên khoa', href: '/dat-lich?type=specialty' },
      { label: 'Đặt khám theo Bác sĩ', href: '/bac-si' },
      { label: 'Đặt khám ngoài giờ', href: '/dat-lich?type=after-hours' },
    ],
  },
  {
    number: 2,
    label: 'Dịch vụ y tế thông minh',
    items: [
      { label: 'Khám từ xa (Gọi Video)', href: '/kham-tu-xa?channel=video' },
      { label: 'Khám từ xa (Chat tư vấn)', href: '/kham-tu-xa?channel=chat' },
      { label: 'Đặt lịch cho người thân', href: '/dat-lich?for=relative' },
    ],
  },
  {
    number: 3,
    label: 'Gói khám sức khỏe',
    items: [
      { label: 'Gói khám tổng quát', href: '/dich-vu?view=health-packages' },
      { label: 'Gói tầm soát chuyên sâu', href: '/dich-vu?view=health-packages' },
      { label: 'Gói sức khỏe doanh nghiệp', href: '/dich-vu?view=health-packages' },
    ],
  },
  {
    number: 4,
    label: 'Hồ sơ & Trực tuyến',
    items: [
      { label: 'Lịch hẹn & Mã QR vé', href: '/profile?tab=appointments' },
      { label: 'Tra cứu Đơn thuốc', href: '/profile?tab=prescriptions' },
      { label: 'Hồ sơ sức khỏe cá nhân', href: '/profile?tab=medical-record' },
      { label: 'Thanh toán trực tuyến', href: '/profile/transactions' },
    ],
  },
] as const;
