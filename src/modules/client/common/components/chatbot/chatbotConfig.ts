export type ChatMessage = {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
};

export type SuggestedQuestion = {
  question: string;
  answer: string;
};

export type CategoryGroup = {
  title: string;
  icon: string;
  questions: SuggestedQuestion[];
};

export const CHATBOT_WELCOME_MESSAGE =
  "Tôi có thể hỗ trợ bạn tìm kiếm các dự án nổi bật, tư vấn pháp lý sổ đỏ hoặc hướng dẫn ký gửi nhà đất. Hãy chọn nhanh các gợi ý phân loại bên dưới:";

export const CATEGORIZED_QUESTIONS: CategoryGroup[] = [
  {
    title: "DỰ ÁN NỔI BẬT",
    icon: "🏢",
    questions: [
      {
        question: "Biệt thự Phú Mỹ Hưng",
        answer: "**Dự án biệt thự Phú Mỹ Hưng – Quận 7**\n*Thông tin chi tiết sản phẩm nổi bật:*\n- **Số lượng**: Chỉ còn *12 căn* biệt thự cao cấp.\n- **Vị trí**: View sông cực đẹp, thoáng mát.\n- **Diện tích**: Rộng từ *200m² - 450m²*.\n- **Pháp lý**: *Sổ đỏ lâu dài*, hạ tầng hoàn thiện.\n- **An ninh**: Bảo vệ & camera giám sát *24/7*.\n\n![Biệt thự Phú Mỹ Hưng](https://picsum.photos/seed/property-1/600/400)\n\n[Xem chi tiết dự án tại đây](/property/du-an-biet-thu-phu-my-hung)"
      },
      {
        question: "Căn hộ The Sun Avenue",
        answer: "**Căn hộ The Sun Avenue – Quận 2**\n*Thông tin chi tiết căn hộ:*\n- **Loại hình**: Căn hộ *2PN* và *3PN* hiện đại.\n- **Tầm nhìn**: View trực diện sông Sài Gòn.\n- **Giá bán**: Chỉ từ **3.2 tỷ**.\n- **Pháp lý**: Đã có *sổ hồng riêng*, nhận nhà ngay.\n- **Hỗ trợ**: Hỗ trợ vay ngân hàng lên tới *70%*.\n\n![Căn hộ The Sun Avenue](https://picsum.photos/seed/property-2/600/400)\n\n[Xem chi tiết căn hộ tại đây](/property/can-ho-the-sun-avenue)"
      },
      {
        question: "Đất nền Long An",
        answer: "**Đất nền Long An – Vị trí đắc địa**\n*Thông tin chi tiết lô đất:*\n- **Diện tích**: Đa dạng từ *100m² - 200m²*.\n- **Vị trí**: Nằm ngay mặt tiền khu dân cư đông đúc.\n- **Tiện ích**: Gần sát chợ, trường học các cấp.\n- **Pháp lý**: *Sổ đỏ chính chủ*, sang tên công chứng ngay.\n- **Giá bán**: Cực kỳ hấp dẫn chỉ từ **1.2 tỷ/nền**.\n\n![Đất nền Long An](https://picsum.photos/seed/property-3/600/400)\n\n[Xem chi tiết đất nền tại đây](/property/dat-nen-long-an-gia-re)"
      },
      {
        question: "Nhà phố Thủ Đức",
        answer: "**Nhà phố Thủ Đức (Cho thuê nguyên căn)**\n*Thông tin chi tiết nhà thuê:*\n- **Quy mô**: Xây dựng *4 tầng*, thiết kế *5 phòng ngủ*.\n- **Đặc điểm**: Nhà mới xây, hẻm xe hơi rộng rãi ra vào thoải mái.\n- **Vị trí**: Gần chợ Thủ Đức và ĐH Công nghệ.\n- **Phù hợp**: Cho gia đình đông người hoặc làm văn phòng thuê dài hạn.\n\n![Nhà phố Thủ Đức](https://picsum.photos/seed/property-4/600/400)\n\n[Xem thông tin nhà thuê tại đây](/property/nha-pho-thu-duc-cho-thue)"
      }
    ]
  },
  {
    title: "KHU VỰC TRỌNG ĐIỂM",
    icon: "📍",
    questions: [
      {
        question: "Bất động sản TP.HCM",
        answer: "**Nhà đất nổi bật tại TP. Hồ Chí Minh**\n*Danh sách sản phẩm chính chủ, pháp lý chuẩn:*\n- **Quận 7**: *Biệt thự Phú Mỹ Hưng* view sông, diện tích 200m² - 450m².\n- **Quận 2**: *Căn hộ The Sun Avenue* 2PN - 3PN, giá từ 3.2 tỷ, đã có sổ hồng.\n- **Thủ Đức**: *Nhà phố 4 tầng* cho thuê nguyên căn hẻm xe hơi gần ĐH Công nghệ.\n\n[Xem danh sách nhà đất tại đây](/property)"
      },
      {
        question: "Nhà đất Bình Dương",
        answer: "**Nhà mặt tiền kinh doanh – Dĩ An, Bình Dương**\n*Thông tin chi tiết nhà đất:*\n- **Diện tích**: *100m²*, kết cấu *1 trệt 2 lầu* kiên cố.\n- **Vị trí**: Mặt tiền đường lớn sầm uất, thuận tiện kinh doanh.\n- **Hiện trạng**: Đang cho thuê kinh doanh thu nhập ổn định **25 triệu/tháng**.\n- **Pháp lý**: *Sổ đỏ chính chủ*, thủ tục mua bán nhanh chóng.\n\n![Nhà mặt tiền Bình Dương](https://picsum.photos/seed/property-9/600/400)\n\n[Xem chi tiết tại đây](/property/nha-mat-tien-binh-duong)"
      },
      {
        question: "Shophouse Biên Hòa",
        answer: "**Shophouse Biên Hòa – Mặt tiền kinh doanh**\n*Thông tin dãy shophouse:*\n- **Kết cấu**: *1 trệt 3 lầu*, vỉa hè rộng rãi cực kỳ đắc địa.\n- **Vị trí**: Mặt tiền đường lớn kinh doanh nhộn nhịp.\n- **Pháp lý**: Đã hoàn công và có *sổ đỏ sở hữu lâu dài*.\n\n![Shophouse Biên Hòa](https://picsum.photos/seed/property-5/600/400)\n\n[Xem chi tiết shophouse tại đây](/property/shophouse-bien-hoa)"
      }
    ]
  },
  {
    title: "TƯ VẤN & PHÁP LÝ",
    icon: "⚖️",
    questions: [
      {
        question: "Pháp lý Sổ Đỏ",
        answer: "**Cam kết pháp lý tại Bất động sản Sổ Đỏ**\n- **100% Sạch**: Cam kết mọi sản phẩm đều có *Sổ Đỏ/Sổ Hồng chính chủ*.\n- **Minh bạch**: Không vướng quy hoạch lộ giới, giải tỏa hay tranh chấp pháp lý.\n- **An toàn**: Hỗ trợ khách hàng check quy hoạch chi tiết trước khi đặt cọc.\n\n[Xem thêm trang giới thiệu pháp lý](/about)"
      },
      {
        question: "Quy trình ký gửi",
        answer: "**Quy trình ký gửi Nhà Đất tại Sổ Đỏ**\n- **Bước 1**: Cung cấp hình ảnh *Sổ đỏ/Sổ hồng* & hình ảnh thực tế nhà đất.\n- **Bước 2**: Gửi kèm mức giá bán hoặc cho thuê mong muốn.\n- **Bước 3**: Bộ phận thẩm định của Sổ Đỏ sẽ liên hệ xác minh và hỗ trợ tìm kiếm khách hàng nhanh chóng.\n\n[Bấm vào đây để gửi ký gửi trực tuyến](/ky-gui)"
      },
      {
        question: "Tuyển dụng & Ứng tuyển",
        answer: "**Tuyển dụng Môi giới Bất động sản**\n*Cơ hội gia nhập đội ngũ chuyên nghiệp:*\n- **Vị trí**: Nhân viên kinh doanh BĐS & Cộng tác viên môi giới.\n- **Quyền lợi**: Cơ chế *hoa hồng hấp dẫn*, đào tạo chuyên nghiệp.\n- **Cách ứng tuyển**: Hãy click chọn nút **'Ứng tuyển ngay'** màu vàng ở góc phải màn hình để điền thông tin và gửi hồ sơ trực tuyến.\n\n[Đọc thêm thông tin tuyển dụng](/recruitment)"
      }
    ]
  }
];

export const CHATBOT_FALLBACK_ANSWERS = [
  "⚠️ Tôi chưa tìm thấy thông tin phù hợp với câu hỏi của bạn. Vui lòng chọn một trong các chủ đề gợi ý ngay dưới đây hoặc liên hệ trực tiếp Hotline 0767 305 619 để được hỗ trợ trực tiếp.",
  "⚠️ Rất tiếc, câu hỏi của bạn không nằm trong bộ từ khóa hỗ trợ của trợ lý ảo. Bạn có thể tham khảo nhanh các chủ đề gợi ý bên dưới nhé!"
];

// Hàm tìm câu trả lời dựa trên từ khóa người dùng nhập vào
export const getBotResponse = (userInput: string): string => {
  const cleanInput = userInput.toLowerCase().trim();

  if (!cleanInput) return "";

  // 1. Kiểm tra khớp chính xác với tất cả câu hỏi gợi ý trong các nhóm
  for (const group of CATEGORIZED_QUESTIONS) {
    const matched = group.questions.find((q) => q.question.toLowerCase() === cleanInput);
    if (matched) return matched.answer;
  }

  // 2. Tìm kiếm theo từ khóa thông minh khớp với dữ liệu thực tế
  if (cleanInput.includes("phú mỹ hưng") || cleanInput.includes("quận 7")) {
    return CATEGORIZED_QUESTIONS[0].questions[0].answer;
  }
  if (cleanInput.includes("the sun avenue") || cleanInput.includes("quận 2")) {
    return CATEGORIZED_QUESTIONS[0].questions[1].answer;
  }
  if (cleanInput.includes("long an")) {
    return CATEGORIZED_QUESTIONS[0].questions[2].answer;
  }
  if (cleanInput.includes("thủ đức")) {
    return CATEGORIZED_QUESTIONS[0].questions[3].answer;
  }

  if (cleanInput.includes("bình dương") || cleanInput.includes("dĩ an")) {
    return CATEGORIZED_QUESTIONS[1].questions[1].answer;
  }
  if (cleanInput.includes("biên hòa") || cleanInput.includes("shophouse")) {
    return CATEGORIZED_QUESTIONS[1].questions[2].answer;
  }

  if (cleanInput.includes("ký gửi") || cleanInput.includes("đăng tin") || cleanInput.includes("bán đất")) {
    return CATEGORIZED_QUESTIONS[2].questions[1].answer;
  }
  if (cleanInput.includes("pháp lý") || cleanInput.includes("sổ đỏ") || cleanInput.includes("sổ hồng") || cleanInput.includes("quy hoạch")) {
    return CATEGORIZED_QUESTIONS[2].questions[0].answer;
  }
  if (cleanInput.includes("tuyển dụng") || cleanInput.includes("ứng tuyển") || cleanInput.includes("việc làm")) {
    return CATEGORIZED_QUESTIONS[2].questions[2].answer;
  }

  if (cleanInput.includes("liên hệ") || cleanInput.includes("hotline") || cleanInput.includes("địa chỉ") || cleanInput.includes("sđt") || cleanInput.includes("điện thoại")) {
    return `Công ty TNHH Môi giới Bất động sản Sổ Đỏ:\n- Hotline hỗ trợ 24/7: 0767 305 619\n- Mã số thuế: 0319616107\n- Địa chỉ: Vui lòng xem thông tin chi tiết tại chân trang (Footer) hoặc mục Liên hệ của website.`;
  }

  // 3. Trả về câu trả lời mặc định ngẫu nhiên nếu không tìm thấy từ khóa phù hợp
  const randomIndex = Math.floor(Math.random() * CHATBOT_FALLBACK_ANSWERS.length);
  return CHATBOT_FALLBACK_ANSWERS[randomIndex];
};
