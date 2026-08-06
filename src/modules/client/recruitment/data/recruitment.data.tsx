import {
  FaUserTie,
  FaUsers,
} from "react-icons/fa";
import {
  ShieldCheck,
  TrendUp,
  Medal,
  Heart,
} from "@phosphor-icons/react";
import type { CompanyValue, Position } from "../types/recruitment.types";
import { BROKER_PROCESS_DETAILS } from "./recruitment.details";

export const COMPANY_VALUES: CompanyValue[] = [
  { icon: <ShieldCheck weight="fill" className="text-xl" />, label: "Pháp lý minh bạch", desc: "Mọi giao dịch đều rõ ràng, an toàn tuyệt đối" },
  { icon: <TrendUp weight="fill" className="text-xl" />, label: "Thu nhập không giới hạn", desc: "Hoa hồng hấp dẫn, thưởng nóng theo giao dịch" },
  { icon: <Medal weight="fill" className="text-xl" />, label: "Đào tạo chuyên nghiệp", desc: "Không cần kinh nghiệm, đào tạo bài bản từ đầu" },
  { icon: <Heart weight="fill" className="text-xl" />, label: "Đồng hành tận tâm", desc: "Hỗ trợ khách hàng và đồng đội 24/7" },
];

export const POSITIONS: Position[] = [
  {
    id: "chuyen-vien-moi-gioi",
    badge: "TUYỂN GẤP",
    icon: <FaUserTie className="text-2xl" />,
    title: "Chuyên viên Môi giới Bất động sản",
    quantity: "10 người",
    salary: "Lương cứng + Hoa hồng cao",
    location: "TP. Hồ Chí Minh",
    type: "Toàn thời gian",
    description: "Tư vấn, dẫn khách xem sản phẩm nhà phố, đất nền sổ đỏ chính chủ. Chăm sóc và phát triển tệp khách hàng được công ty hỗ trợ. Cập nhật giỏ hàng, phối hợp đội nhóm chốt giao dịch.",
    requirements: [
      "Không cần kinh nghiệm — được đào tạo bài bản từ đầu",
      "Chăm chỉ, trung thực, ham học hỏi",
      "Có phương tiện đi lại và điện thoại thông minh",
      "Yêu thích nghề môi giới bất động sản",
    ],
    benefits: [
      "Đào tạo miễn phí bởi chuyên gia nhiều năm kinh nghiệm",
      "Hoa hồng cạnh tranh nhất thị trường (30-50%)",
      "Thưởng nóng ngay khi chốt giao dịch",
      "Lộ trình thăng tiến rõ ràng lên Trưởng nhóm/Trưởng phòng",
      "Công cụ hỗ trợ bán hàng và marketing miễn phí",
    ],
    details: BROKER_PROCESS_DETAILS,
  },
  {
    id: "truong-nhom-kinh-doanh",
    badge: "ƯU TIÊN",
    icon: <FaUsers className="text-2xl" />,
    title: "Trưởng nhóm Kinh doanh",
    quantity: "2 người",
    salary: "Thu nhập thỏa thuận",
    location: "TP. Hồ Chí Minh",
    type: "Toàn thời gian",
    description: "Xây dựng, đào tạo và quản lý đội nhóm môi giới 5-10 người. Lập kế hoạch kinh doanh và chịu trách nhiệm chỉ tiêu của nhóm. Hỗ trợ thành viên đàm phán và chốt các giao dịch quan trọng.",
    requirements: [
      "Tối thiểu 1 năm kinh nghiệm môi giới bất động sản",
      "Có tinh thần trách nhiệm và kỹ năng dẫn dắt đội nhóm",
      "Ưu tiên ứng viên từng quản lý nhóm kinh doanh",
      "Kỹ năng giao tiếp và thuyết trình tốt",
    ],
    benefits: [
      "Chia hoa hồng quản lý trên doanh số toàn nhóm",
      "Được trao quyền chủ động xây dựng và tuyển chọn nhân sự",
      "Tham gia các khóa huấn luyện quản lý chuyên sâu",
      "Phụ cấp quản lý và thưởng KPI hàng tháng",
      "Cơ hội thăng tiến lên Giám đốc kinh doanh",
    ],
    details: BROKER_PROCESS_DETAILS,
  },
];