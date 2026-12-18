export interface PrivacyPolicySection {
  key: 'purpose' | 'security' | 'rights'
  title: string
  items: string[]
}

export const PRIVACY_POLICY_INTRO =
  'VitaCare Clinic thu thập, xử lý và bảo vệ dữ liệu cá nhân cũng như hồ sơ bệnh án điện tử của người bệnh theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (hiệu lực từ 01/01/2026), Luật Khám bệnh, chữa bệnh số 15/2023/QH15 và Thông tư số 13/2025/TT-BYT của Bộ Y tế về triển khai Hồ sơ bệnh án điện tử.'

export const PRIVACY_POLICY_SECTIONS: PrivacyPolicySection[] = [
  {
    key: 'purpose',
    title: '1. Phạm vi & mục đích thu thập dữ liệu (Luật 91/2025/QH15)',
    items: [
      'Định danh người bệnh chính xác bằng họ tên, ngày sinh, số điện thoại và số định danh cá nhân/CCCD khi đặt lịch khám, tiếp nhận tại quầy và cấp mã QR check-in.',
      'Lập và quản lý Hồ sơ bệnh án điện tử (tiền sử bệnh, dị ứng, nhóm máu, chỉ số sinh tồn, kết quả khám & đơn thuốc) theo Thông tư 13/2025/TT-BYT, lộ trình chuyển đổi bệnh án điện tử 2026.',
      'Gửi thông báo nhắc lịch khám, cập nhật thứ tự hàng đợi phòng khám theo thời gian thực và xử lý hoàn tiền khi hủy lịch hợp lệ.',
    ],
  },
  {
    key: 'security',
    title: '2. Bảo vệ dữ liệu cá nhân nhạy cảm & an toàn bệnh án điện tử',
    items: [
      'Thông tin sức khỏe và hồ sơ bệnh án là dữ liệu cá nhân nhạy cảm theo Luật Bảo vệ dữ liệu cá nhân 2025, chỉ được xử lý khi có sự đồng ý rõ ràng của người bệnh hoặc người giám hộ hợp pháp.',
      'Hệ thống áp dụng kiểm soát truy cập theo vai trò (RBAC): chỉ người bệnh và nhân sự y tế được phân quyền đúng phạm vi khám chữa bệnh mới có quyền truy cập.',
      'Dữ liệu truyền tải được mã hóa qua HTTPS; thông tin liên hệ nhạy cảm (SĐT, email) không bị lộ trên các API tìm kiếm công khai; tư vấn trực tuyến sử dụng WebRTC P2P và dữ liệu được sao lưu dự phòng định kỳ an toàn.',
    ],
  },
  {
    key: 'rights',
    title: '3. Quyền của người bệnh đối với dữ liệu cá nhân',
    items: [
      'Quyền được biết, đồng ý hoặc không đồng ý trước khi cung cấp thông tin hành chính và dữ liệu sức khỏe.',
      'Quyền truy cập, xem lại, chỉnh sửa hoặc xóa hồ sơ người khám không còn sử dụng trong mục Hồ sơ cá nhân.',
      'Quyền yêu cầu hỗ trợ giải đáp, khiếu nại hoặc cập nhật thông tin định danh qua bộ phận Tiếp nhận / trang Liên hệ của VitaCare Clinic.',
    ],
  },
]
