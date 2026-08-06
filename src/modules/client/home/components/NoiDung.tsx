"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  Buildings,
  HouseSimple,
  Tree,
  FileText,
  HouseLine,
  PlayCircle,
  VideoCamera,
  BookOpen,
  Ruler,
  ArrowRight,
  CaretDown,
  CaretUp,
} from "@phosphor-icons/react";

/* ===========================
 *  DATA
 * =========================== */

const FEATURES = [
  {
    key: "apartment",
    label: "Căn hộ / Dự án",
    Icon: Buildings,
    Accent: Tree,
  },
  {
    key: "legal",
    label: "Nhà đất pháp lý minh bạch",
    Icon: FileText,
    Accent: HouseLine,
  },
  {
    key: "video",
    label: "Tin đăng Video / Review thực tế",
    Icon: VideoCamera,
    Accent: PlayCircle,
  },
  {
    key: "knowledge",
    label: "Kiến thức BĐS / Pháp lý",
    Icon: BookOpen,
    Accent: Ruler,
  },
] as const;

const SHORT_DESCRIPTION =
  "moigioibatdongsansodo.com là nền tảng kết nối môi giới và khách hàng uy tín hàng đầu tại Việt Nam, chuyên về các bất động sản có pháp lý sổ đỏ, sổ hồng rõ ràng. Chúng tôi mang đến hệ thống tin đăng được xác thực minh bạch, hỗ trợ công cụ tìm kiếm thông minh theo vị trí, mức giá và phong thủy.";

const FULL_DESCRIPTION = `${SHORT_DESCRIPTION}
Dù bạn đang tìm kiếm bán căn hộ chung cư sổ đỏ, nhà riêng mặt phố, hay đất nền dự án tiềm năng, moigioibatdongsansodo.com cam kết đồng hành mang lại giải pháp an toàn và tối ưu nhất cho mọi giao dịch.`;

type CategoryColumn = {
  title: string;
  links: { label: string; href: string }[];
};

const LINK_GRID: CategoryColumn[] = [
  // ===== HÀNG 1 =====
  {
    title: "Chủ đề nổi bật",
    links: [
      { label: "Tin tức bất động sản", href: "/posts" },
      { label: "Bất động sản Hà Nội", href: "/property?city=H%C3%A0+N%E1%BB%99i" },
      { label: "Bất động sản TP. Hồ Chí Minh", href: "/property?city=H%E1%BB%93+Ch%C3%AD+Minh" },
      { label: "Báo cáo thị trường BĐS", href: "/reports" },
      { label: "Kiến thức pháp lý sổ đỏ", href: "/knowledge/legal" },
    ],
  },
  {
    title: "Bất động sản bán",
    links: [
      { label: "Bán căn hộ chung cư sổ đỏ", href: "/property?transactionType=B%C3%A1n&type=C%C4%83n+h%E1%BB%99" },
      { label: "Bán nhà riêng chính chủ", href: "/property?transactionType=B%C3%A1n&type=Nh%C3%A0+ri%C3%AAng" },
      { label: "Bán biệt thự, liền kề", href: "/property?transactionType=B%C3%A1n&type=Bi%E1%BB%87t+th%E1%BB%B1" },
      { label: "Bán nhà mặt phố, shophouse", href: "/property?transactionType=B%C3%A1n&type=Shophouse" },
      { label: "Bán đất nền thổ cư", href: "/property?transactionType=B%C3%A1n&type=%C4%90%E1%BA%A5t+n%E1%BB%81n" },
    ],
  },
  {
    title: "Bất động sản thuê",
    links: [
      { label: "Cho thuê nhà mặt phố sổ đỏ", href: "/property?transactionType=Cho+thu%C3%AA&type=Nh%C3%A0+m%E1%BA%B7t+ph%E1%BB%91" },
      { label: "Cho thuê căn hộ chung cư", href: "/property?transactionType=Cho+thu%C3%AA&type=C%C4%83n+h%E1%BB%99" },
      { label: "Cho thuê nhà riêng nguyên căn", href: "/property?transactionType=Cho+thu%C3%AE&type=Nh%C3%A0+ri%C3%AAng" },
      { label: "Cho thuê biệt thự, liền kề", href: "/property?transactionType=Cho+thu%C3%AA&type=Bi%E1%BB%87t+th%E1%BB%B1" },
      { label: "Cho thuê mặt bằng kinh doanh", href: "/property?transactionType=Cho+thu%C3%AA&type=M%E1%BA%B7t+b%E1%BA%B1ng" },
    ],
  },
  {
    title: "Bất động sản toàn quốc",
    links: [
      { label: "Mua bán bất động sản Hà Nội", href: "/property?transactionType=B%C3%A1n&city=H%C3%A0+N%E1%BB%99i" },
      { label: "Cho thuê bất động sản Hà Nội", href: "/property?transactionType=Cho+thu%C3%AA&city=H%C3%A0+N%E1%BB%99i" },
      { label: "Mua bán bất động sản TP.HCM", href: "/property?transactionType=B%C3%A1n&city=H%E1%BB%93+Ch%C3%AD+Minh" },
      { label: "Cho thuê bất động sản TP.HCM", href: "/property?transactionType=Cho+thu%C3%AA&city=H%E1%BB%93+Ch%C3%AD+Minh" },
      { label: "Mua bán BĐS Bình Dương / Đồng Nai", href: "/property?transactionType=B%C3%A1n&province=B%C3%ACnh+D%C6%B0%C6%A1ng+%2F+%C4%90%E1%BB%93ng+Nai" },
    ],
  },
  // ===== HÀNG 2 =====
  {
    title: "Dự án nổi bật",
    links: [
      { label: "Dự án căn hộ sổ đỏ", href: "/projects?type=C%C4%83n+h%E1%BB%99" },
      { label: "Biệt thự / Shophouse cao cấp", href: "/projects?type=Bi%E1%BB%87t+th%E1%BB%B1" },
      { label: "Khu đô thị mới quy hoạch", href: "/projects?type=Khu+%C4%91%C3%B4+th%E1%BB%8B" },
      { label: "Khu phức hợp thương mại", href: "/projects?type=Khu+ph%E1%BB%A9c+h%E1%BB%A3p" },
      { label: "Dự án nhà ở xã hội", href: "/projects?type=Nh%C3%A0+%E1%BB%9F+x%C3%A3+h%E1%BB%99i" },
    ],
  },
  {
    title: "Chủ đầu tư nổi bật",
    links: [
      { label: "Dự án sổ đỏ Vinhomes", href: "/developers/vinhomes" },
      { label: "Bất động sản Sunshine Group", href: "/developers/sunshine-group" },
      { label: "Bất động sản Phú Mỹ Hưng", href: "/developers/phu-my-hung" },
      { label: "Bất động sản Masterise Homes", href: "/developers/masterise-homes" },
      { label: "Bất động sản Hưng Thịnh", href: "/developers/hung-thinh" },
    ],
  },
  {
    title: "BĐS Theo Quận / Huyện",
    links: [
      { label: "Nhà riêng TP. Hồ Chí Minh", href: "/property?type=Nh%C3%A0+ri%C3%AAng&city=H%E1%BB%93+Ch%C3%AD+Minh" },
      { label: "Căn hộ chung cư Hà Nội", href: "/property?type=C%C4%83n+h%E1%BB%99&city=H%C3%A0+N%E1%BB%99i" },
      { label: "Nhà mặt phố TP. Hồ Chí Minh", href: "/property?type=Nh%C3%A0+m%E1%BA%B7t+ph%E1%BB%91&city=H%E1%BB%93+Ch%C3%AD+Minh" },
      { label: "Đất nền dự án Bình Dương", href: "/property?type=%C4%90%E1%BA%A5t+n%E1%BB%81n&province=B%C3%ACnh+D%C6%B0%C6%A1ng" },
      { label: "Nhà đất thổ cư Đồng Nai", href: "/property?province=%C4%90%E1%BB%93ng+Nai" },
    ],
  },
  {
    title: "Tra cứu giá BĐS",
    links: [
      { label: "Giá đất nền sổ đỏ Hà Nội", href: "/price/land-hanoi" },
      { label: "Giá nhà riêng TP.HCM", href: "/price/house-hcm" },
      { label: "Giá biệt thự, liền kề", href: "/price/villa" },
      { label: "Giá nhà mặt phố kinh doanh", href: "/price/shophouse" },
      { label: "Giá shophouse trung tâm", href: "/price/shophouse-central" },
    ],
  },
];

/* ===========================
 *  COMPONENTS
 * =========================== */

type CategoryColumnProps = {
  title: string;
  links: { label: string; href: string }[];
};

const CategoryColumn: React.FC<CategoryColumnProps> = ({ title, links }) => (
  <div>
    <h3 className="text-base font-bold text-charcoal-900 mb-4 sm:mb-5 relative flex items-center gap-2">
      <span className="w-7 sm:w-8 h-0.5 bg-gradient-to-r from-gold-500 to-gold-400 rounded-full shrink-0" />
      <span className="leading-snug">{title}</span>
    </h3>
    <ul className="space-y-2.5 sm:space-y-3">
      {links.map((link) => (
        <li key={link.label}>
          <Link
            href={link.href}
            className="text-sm text-charcoal-700 hover:text-gold-600 transition-colors duration-200 inline-flex items-center gap-2 group"
          >
            <ArrowRight className="text-xs text-charcoal-900 group-hover:text-gold-500 transition-all shrink-0" />
            <span className="leading-snug">{link.label}</span>
          </Link>
        </li>
      ))}
      <li>
        <Link
          href="#"
          className="text-xs sm:text-sm text-gold-600 hover:text-gold-700 transition-colors duration-200 inline-flex items-center gap-1 font-semibold pt-1"
        >
          Xem thêm
          <ArrowRight className="text-xs" weight="bold" />
        </Link>
      </li>
    </ul>
  </div>
);

const BrandDescription: React.FC = () => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="mb-10 sm:mb-12 lg:mb-14">
      <div className="flex items-start gap-4 sm:gap-6">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-charcoal-900 uppercase tracking-wide mb-3 sm:mb-4 leading-tight text-center">
            moigioibatdongsansodo.com <br /> <span className="text-lg font-normal text-charcoal-700">Nền tảng Bất động sản Sổ đỏ</span>{" "}
            <span className="text-gold-500">chính chủ</span>
          </h2>
          <p
            className={`text-sm sm:text-base text-charcoal-700 leading-relaxed whitespace-pre-line transition-all ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {expanded ? FULL_DESCRIPTION : SHORT_DESCRIPTION}
          </p>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600 hover:text-gold-700 transition-colors"
          >
            {expanded ? "Thu gọn" : "Xem thêm"}
            {expanded ? (
              <CaretUp weight="bold" />
            ) : (
              <CaretDown weight="bold" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

const FeatureIcons: React.FC = () => (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-10 lg:mb-12">
    {FEATURES.map(({ key, label, Icon, Accent }) => (
      <div
        key={key}
        className="flex items-center gap-3 px-3 sm:px-4 py-3 sm:py-4 rounded-xl bg-white border border-cream-400 hover:border-gold-500/60 hover:shadow-soft transition-all duration-300 group"
      >
        <div className="relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-gradient-to-br from-gold-500 to-gold-400 flex items-center justify-center text-charcoal-900 shadow-sm group-hover:shadow-gold-glow transition-all">
          <Icon weight="fill" className="text-lg sm:text-xl" />
          <Accent
            weight="fill"
            className="absolute -bottom-1 -right-1 text-[10px] bg-cream-200 text-gold-700 rounded-full p-0.5 ring-2 ring-white"
          />
        </div>
        <span className="text-xs sm:text-sm text-charcoal-800 font-medium leading-snug">
          {label}
        </span>
      </div>
    ))}
  </div>
);

/* ===========================
 *  MAIN COMPONENT
 * =========================== */

const NoiDung = () => {
  return (
    <section className="w-full bg-cream-gradient py-10 sm:py-12 lg:py-14 border-t border-charcoal-900/10 relative overflow-hidden">
      {/* Subtle gold decorative line at top */}
      <div className="container-luxury relative">
        <FeatureIcons />
        <BrandDescription />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:gap-x-8">
          {LINK_GRID.map((col) => (
            <CategoryColumn key={col.title} {...col} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default NoiDung;
