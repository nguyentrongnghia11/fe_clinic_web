import Link from "next/link";
import { GiYinYang } from "react-icons/gi";
import { FaCalculator, FaSun, FaFileInvoiceDollar } from "react-icons/fa";

export const DANH_SACH_TIEN_ICH = [
  {
    id: "xem-tuoi-xay-nha",
    label: "Xem tuổi xây nhà",
    moTa: "Kiểm tra Kim Lâu, Hoang Ốc, Tam Tai và gợi ý năm đẹp",
    icon: <GiYinYang className="text-2xl" />,
    iconWrapClass: "bg-cyan-50 text-cyan-500",
  },
  {
    id: "chi-phi-xay-nha",
    label: "Chi phí xây nhà",
    moTa: "Ước tính chi phí xây dựng theo diện tích và gói hoàn thiện",
    icon: <FaFileInvoiceDollar className="text-2xl" />,
    iconWrapClass: "bg-orange-50 text-orange-500",
  },
  {
    id: "tinh-lai-suat",
    label: "Tính lãi suất",
    moTa: "Tính tiền trả góp hàng tháng theo dư nợ giảm dần hoặc niên kim",
    icon: <FaCalculator className="text-2xl" />,
    iconWrapClass: "bg-purple-50 text-purple-500",
  },
  {
    id: "tu-van-phong-thuy",
    label: "Tư vấn phong thuỷ",
    moTa: "Tra cứu cung mệnh, hướng nhà và màu sắc hợp tuổi",
    icon: <FaSun className="text-2xl" />,
    iconWrapClass: "bg-amber-50 text-amber-500",
  },
];

const UtilitiesIndex = () => (
  <div className="w-full">
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-2 text-[#15803D] text-xs font-bold uppercase tracking-widest mb-3">
          <span className="w-6 h-px bg-[#15803D]" />
          Tiện ích
          <span className="w-6 h-px bg-[#15803D]" />
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-neutral-800 mb-3">Hỗ trợ tiện ích</h1>
        <p className="text-neutral-500 text-sm md:text-base max-w-xl mx-auto">
          Bộ công cụ miễn phí hỗ trợ quyết định mua bán và xây dựng nhà đất
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
        {DANH_SACH_TIEN_ICH.map((tienIch) => (
          <Link
            key={tienIch.id}
            href={`/tien-ich/${tienIch.id}`}
            className="flex items-start gap-4 bg-white rounded-2xl border border-neutral-100 shadow-sm px-5 py-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 no-underline"
          >
            <span
              className={`flex items-center justify-center w-12 h-12 rounded-xl shrink-0 ${tienIch.iconWrapClass}`}
            >
              {tienIch.icon}
            </span>
            <span>
              <span className="block font-semibold text-neutral-800 text-base mb-1">{tienIch.label}</span>
              <span className="block text-sm text-neutral-500">{tienIch.moTa}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  </div>
);

export default UtilitiesIndex;
