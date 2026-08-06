import type { PositionDetailItem } from "../types/recruitment.types";

export const BROKER_PROCESS_DETAILS: PositionDetailItem[] = [
  {
    id: "commission",
    title: "Hoa hồng môi giới: 3%",
    content:
      "Hoa hồng môi giới 3% trên giá trị chuyển nhượng thành công. Chủ nhà đồng ý thanh toán phí môi giới bằng 3% giá trị chuyển nhượng thực tế khi giao dịch thành công.",
  },
  {
    id: "owner-verification",
    title: "I. Xác minh chủ sở hữu",
    content:
      "Yêu cầu xem Sổ hồng/Sổ đỏ bản gốc hoặc bản chụp rõ nét.",
    items: [
      "Đúng tên chủ sở hữu.",
      "Diện tích.",
      "Thửa đất, tờ bản đồ.",
      "Hình thức sử dụng.",
      "Tài sản gắn liền với đất.",
      "Có thế chấp ngân hàng không.",
      "Có tranh chấp hay đang bị kê biên không.",
    ],
  },
  {
    id: "signer-verification",
    title: "II. Xác minh người ký",
    items: [
      "Chính chủ.",
      "Hoặc người được ủy quyền công chứng còn hiệu lực.",
    ],
    content:
      "Nếu tài sản là tài sản chung: vợ chồng cùng ký, hoặc có giấy ủy quyền hợp lệ.",
  },
  {
    id: "required-info",
    title: "III. Thông tin bắt buộc phải lấy",
    items: [
      "Họ tên chủ nhà",
      "Số điện thoại",
      "CCCD",
      "Địa chỉ thường trú",
      "Email (nếu có)",
      "Zalo",
    ],
  },
  {
    id: "property-info",
    title: "IV. Thông tin bất động sản",
    items: [
      "Địa chỉ chính xác",
      "Diện tích đất",
      "Diện tích xây dựng",
      "Kết cấu nhà",
      "Hướng",
      "Đường trước nhà",
      "Quy hoạch",
      "Pháp lý",
      "Nội thất",
      "Hiện trạng",
      "Đang cho thuê hay đang ở",
    ],
  },
  {
    id: "sale-price",
    title: "V. Giá bán",
    content: "Hỏi rõ các nội dung sau:",
    items: [
      "Giá mong muốn.",
      "Giá cuối cùng có thể bán.",
      "Có thương lượng không.",
      "Có bao thuế phí không.",
      "Để lại nội thất gì.",
    ],
  },
  {
    id: "commission-detail",
    title: "VI. Hoa hồng",
    content:
      "Thỏa thuận rõ: Hoa hồng môi giới 3% trên giá trị chuyển nhượng thành công. Trong hợp đồng ghi rõ: Chủ nhà đồng ý thanh toán phí môi giới bằng 3% giá trị chuyển nhượng thực tế khi giao dịch thành công.",
  },
  {
    id: "advertising-rights",
    title: "VII. Quyền quảng cáo",
    content: "Hỏi chủ nhà:",
    items: [
      "Có được đăng Facebook không?",
      "Có được đăng Website không?",
      "Có được quay video không?",
      "Có được chụp flycam không?",
      "Có được gắn bảng bán không?",
    ],
  },
  {
    id: "owner-commitment",
    title: "VIII. Cam kết của chủ nhà",
    content: "Chủ nhà cam kết:",
    items: [
      "Cung cấp thông tin đúng sự thật.",
      "Không che giấu tranh chấp.",
      "Không bán cho môi giới khác trong thời gian độc quyền (nếu có).",
      "Báo ngay khi đổi giá.",
      "Không tự ý giao dịch với khách do môi giới giới thiệu.",
    ],
  },
  {
    id: "required-documents",
    title: "IX. Hồ sơ cần xin",
    items: [
      "Ảnh sổ hồng.",
      "CCCD chủ nhà.",
      "Ảnh hiện trạng.",
      "Video nhà.",
      "Vị trí Google Maps.",
      "Hóa đơn điện nước (nếu cần).",
    ],
  },
  {
    id: "consignment-term",
    title: "X. Thời hạn ký gửi",
    content:
      "Nên để 60 ngày hoặc 90 ngày. Gia hạn bằng văn bản hoặc tin nhắn xác nhận.",
  },
  {
    id: "client-visit-rules",
    title: "XI. Quy định dẫn khách",
    content: "Mỗi lần dẫn khách cần:",
    items: [
      "Báo trước cho chủ nhà.",
      "Không tự ý đưa khách vào.",
      "Ghi nhận thời gian dẫn khách.",
      "Lưu danh sách khách đã xem.",
    ],
  },
  {
    id: "deal-closure",
    title: "XII. Khi khách chốt",
    content: "Kiểm tra lại:",
    items: [
      "Giá bán.",
      "Tiền cọc.",
      "Thời gian công chứng.",
      "Thời gian bàn giao.",
      "Thuế phí ai chịu.",
      "Hoa hồng 3% được thanh toán khi nào.",
    ],
  },
];