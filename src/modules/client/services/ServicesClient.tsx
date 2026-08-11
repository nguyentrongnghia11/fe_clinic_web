"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain,
  Users,
  ShieldCheck,
  ChatCircleText,
  MagnifyingGlass,
  FirstAid,
  Heart,
  Phone,
  Calendar,
  ArrowRight,
  Headset
} from "@phosphor-icons/react";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";

const spritesheet1 = "https://lh3.googleusercontent.com/aida-public/AB6AXuAGBWO5vs9kC05LgO5mx9DmNJ5dUJKPciApgi58tJ_ssqYDfQnXtWFgZxTHKVOix0UScf6eD55RpjMK8MGObAgZi9q9tgECbTGVAAedCWsjIQudp_qo7iKOvRvimAfwqCqZ1o82qm5T33nISh5IdgIswxobyB2kFT-Tqy1uSfhxb0VPB5jP5aC8GP0k3Od-1LITOMjmERQcOU38D48r7-SOtZauJjfKtVgpsH9iwajK-LuWa_GzMRsKRpSQ-_BVDbasI4_xx790";
const spritesheet2 = "https://lh3.googleusercontent.com/aida-public/AB6AXuDxfWLuv0tK1pvNZl-iFrzDdH9DrubSkeF-6vKgN73Jz88JZbj1Eud-oQvKn8CO6VpWVPBS1lLFmK9guUicNjlknSwQKF0iHkN_xjdXr3AxhjU3CoUWZv4EOlqM-0FzaKscnLDydNUR2gXCV65NEpIaJAza4PgW8H--JBc6FPqThVIDUXZAXjQVX9OAAMmYwZbXJGjbwaDdGWY4Ptyp55OKuu1bas83G9W3kEMt524qSauyXwzfDFltUdGVKBsmxgmsUZcEt5vc";

const servicesList = [
  {
    title: "Đặt khám tại cơ sở",
    spritesheet: spritesheet1,
    style: {
      clipPath: "inset(0px 85.7% 0px 0px)",
      transform: "scale(7)",
      transformOrigin: "left center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Đặt khám chuyên khoa",
    spritesheet: spritesheet1,
    style: {
      clipPath: "inset(0px 71.4% 0px 14.3%)",
      transform: "scale(7)",
      transformOrigin: "21% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Gọi video với bác sĩ",
    spritesheet: spritesheet1,
    style: {
      clipPath: "inset(0px 57.1% 0px 28.6%)",
      transform: "scale(7)",
      transformOrigin: "35% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Đặt lịch xét nghiệm",
    spritesheet: spritesheet1,
    style: {
      clipPath: "inset(0px 42.8% 0px 42.9%)",
      transform: "scale(7)",
      transformOrigin: "50% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Đặt khám ngoài giờ",
    spritesheet: spritesheet1,
    style: {
      clipPath: "inset(0px 28.5% 0px 57.2%)",
      transform: "scale(7)",
      transformOrigin: "64% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Giúp việc cá nhân",
    spritesheet: spritesheet1,
    style: {
      clipPath: "inset(0px 14.2% 0px 71.5%)",
      transform: "scale(7)",
      transformOrigin: "78% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Khám doanh nghiệp",
    spritesheet: spritesheet1,
    style: {
      clipPath: "inset(0px 0px 0px 85.8%)",
      transform: "scale(7)",
      transformOrigin: "right center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Đặt khám theo bác sĩ",
    spritesheet: spritesheet2,
    style: {
      clipPath: "inset(0px 85.7% 0px 0px)",
      transform: "scale(7)",
      transformOrigin: "left center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Đặt lịch Chụp phim & Nội soi",
    spritesheet: spritesheet2,
    style: {
      clipPath: "inset(0px 71.4% 0px 14.3%)",
      transform: "scale(7)",
      transformOrigin: "21% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Gói khám sức khỏe",
    spritesheet: spritesheet2,
    style: {
      clipPath: "inset(0px 57.1% 0px 28.6%)",
      transform: "scale(7)",
      transformOrigin: "35% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Y tế tại nhà",
    spritesheet: spritesheet2,
    style: {
      clipPath: "inset(0px 42.8% 0px 42.9%)",
      transform: "scale(7)",
      transformOrigin: "50% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Tư vấn khám bệnh",
    spritesheet: spritesheet2,
    style: {
      clipPath: "inset(0px 28.5% 0px 57.2%)",
      transform: "scale(7)",
      transformOrigin: "64% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Khám sức khỏe thông tư",
    spritesheet: spritesheet2,
    style: {
      clipPath: "inset(0px 14.2% 0px 71.5%)",
      transform: "scale(7)",
      transformOrigin: "78% center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
  {
    title: "Mua thuốc tại An Khang",
    spritesheet: spritesheet2,
    style: {
      clipPath: "inset(0px 0px 0px 85.8%)",
      transform: "scale(7)",
      transformOrigin: "right center",
      filter: "hue-rotate(120deg) saturate(1.5)",
    },
  },
];

const bookingTypes = [
  { ...servicesList[1], type: 'SPECIALTY_EXAM', href: '/dat-lich?type=specialty' },
  { ...servicesList[9], type: 'HEALTH_PACKAGE', href: '/dich-vu?view=health-packages#health-packages' },
  { ...servicesList[11], type: 'CONSULTATION', href: '/dat-lich?type=consultation' },
  { ...servicesList[4], type: 'AFTER_HOURS', href: '/dat-lich?type=after-hours' },
];

const ServicesClient = () => {
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const { data, isLoading, isError } = useHomepageQuery(selectedBranchId);
  useEffect(() => {
    if (!selectedBranchId && data?.selectedBranch?.id) setSelectedBranchId(data.selectedBranch.id);
  }, [data?.selectedBranch?.id, selectedBranchId, setSelectedBranchId]);
  const healthPackages = data?.healthPackages ?? [];
  const visibleBookingTypes = (data?.bookingMethods ?? []).map((configured, index) => {
    const template = bookingTypes.find((item) => item.type === configured.type) || bookingTypes[index % bookingTypes.length];
    return { ...template, type: configured.type, title: configured.displayName, description: configured.description || '', href: configured.route || template.href };
  });

  return (
    <div className="w-full bg-neutral-50 pt-[72px]">
      {/* Hero Section */}
      <section className="relative h-[480px] lg:h-[540px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            className="w-full h-full object-cover"
            alt="Clinical hospital corridor"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD36ZqumMb_pM87IGjj81dMUon2nmtXfCeXwvOKPDC9P_xxZNWTojslq-SLg8tMP_N5iMSbTohJ7iNDZYHt-hGtb6DeyxEwEe6ySOEoxsA7S-DSgNrvcYSVZJZD0gGx7U98rgV1e54SlDnNtdItQrohV91eghOaFy_RDRCdI4-H_nau21PIHvWncc4K-jLHo9wLgqwnmar1aI88JRsNSbFInypxdUXBErShIZvLtpalVgKZvhlpmM70Tk8WXav2veBIq-vu1zvK"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-primary-100/80 text-brand px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 border border-brand/10">
              <ShieldCheck className="w-4 h-4" />
              Clinical Excellence
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-neutral-800 mb-4 leading-tight">
              Dịch vụ Y tế Chuyên sâu
            </h1>
            <p className="font-sans text-sm sm:text-base lg:text-lg text-neutral-600 mb-6 leading-relaxed">
              Trải nghiệm dịch vụ chăm sóc sức khỏe chuẩn quốc tế với công nghệ AI tiên tiến và đội ngũ chuyên gia đầu ngành tại MediLink Global.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/dat-lich" className="bg-brand text-white px-6 py-3 rounded-lg font-semibold text-sm shadow-md hover:bg-primary-700 hover:shadow-lg transition-all duration-200">
                Khám phá ngay
              </Link>
              <a href="#services-list" className="bg-white/90 border border-neutral-200 text-brand px-6 py-3 rounded-lg font-semibold text-sm hover:bg-white transition-all duration-200">
                Xem danh mục
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Specialty Grid Section */}
      <section id="services-list" className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-12 lg:mb-16 text-center">
          <h2 className="text-2xl lg:text-3xl font-bold text-neutral-800 mb-3">
            Danh Mục Dịch Vụ Mũi Nhọn
          </h2>
          <p className="font-sans text-sm sm:text-base text-neutral-500 max-w-2xl leading-relaxed">
            Chúng tôi cung cấp các gói dịch vụ đa dạng và tiện lợi, kết hợp giữa kinh nghiệm lâm sàng và hạ tầng số hóa thông minh để chăm sóc bạn tốt nhất.
          </p>
        </div>

        {!!data?.branches.length && <div className="mx-auto mb-8 max-w-md"><label className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-500">Cơ sở áp dụng</label><select value={selectedBranchId || data.selectedBranch?.id || ''} onChange={(event) => setSelectedBranchId(event.target.value)} className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-brand">{data.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></div>}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {visibleBookingTypes.map((service, index) => (
            <Link href={service.href} key={service.title}>
            <motion.div
              key={index}
              whileHover={{ y: -4, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)" }}
              className="group flex min-h-28 items-center gap-5 rounded-2xl border border-neutral-200/60 bg-white p-5 text-left shadow-sm transition-all duration-200 hover:border-brand/30"
            >
              <div className="w-16 h-16 mb-3 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  alt={service.title}
                  className="max-w-full max-h-full object-contain"
                  src={service.spritesheet}
                  style={service.style}
                />
              </div>
              <span><span className="block text-base font-bold text-neutral-700 transition-colors group-hover:text-brand">{service.title}</span>{service.description && <span className="mt-1 block text-sm text-neutral-500">{service.description}</span>}</span>
            </motion.div></Link>
          ))}
        </div>
        {!isLoading && !visibleBookingTypes.length && <p className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">Cơ sở này chưa bật hình thức đặt khám nào.</p>}
      </section>

      <section id="health-packages" className="border-y border-emerald-100 bg-emerald-50/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mb-9 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Chăm sóc toàn diện</p><h2 className="mt-2 text-2xl font-bold text-neutral-800 lg:text-3xl">Gói khám sức khỏe</h2><p className="mt-2 text-sm text-neutral-500">Các gói đa dịch vụ được cấu hình trực tiếp từ hệ thống phòng khám.</p></div></div>{isLoading ? <div className="grid gap-5 md:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div> : healthPackages.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{healthPackages.map((item) => <article key={item.id} className="flex flex-col rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"><h3 className="text-lg font-bold text-neutral-800">{item.name}</h3><p className="mt-2 line-clamp-2 text-sm text-neutral-500">{item.description}</p><ul className="mt-4 flex-1 space-y-2 border-t border-neutral-100 pt-4">{item.items.slice(0,5).map(({ medicalService }) => <li key={medicalService.id} className="text-sm text-neutral-600">✓ {medicalService.name}</li>)}</ul><div className="mt-5 flex items-center justify-between"><strong className="text-xl text-brand">{Number(item.price).toLocaleString('vi-VN')}đ</strong><Link href={`/dat-lich?type=health-package&branchId=${item.branchId}&packageId=${item.id}`} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white">Đăng ký</Link></div></article>)}</div> : <div className="rounded-xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-neutral-500">{isError ? 'Không tải được gói khám. Vui lòng thử lại.' : 'Chưa có gói khám đang áp dụng.'}</div>}</div>
      </section>

      {/* Why Choose MediLink */}
      <section className="py-16 lg:py-24 bg-primary-50/30 border-y border-neutral-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="relative">
            <img
              className="rounded-2xl shadow-xl z-10 relative w-full h-[320px] lg:h-[400px] object-cover"
              alt="Medical diagnostic suite"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCh3qvA4EBnSLsteoTHe09lM7RwlMyqIegJVv3DxvzR2nDPkl95sT-nVNcynNjEracNAOv7PkEk_sTRp9WmIi5QWdlsBukWnVQ9o4NcQk6C82JSGCutnOiJkyLLbZZ6MEF8qWF2mcTsRm4I5TacPBd_dUCK2180w23wRE5LNRm81foPUMzaDyDN5XSGo5rWtG035B0aB-v2VXhPnyxFsAi5HHg6M9RBr5k0V9oPfWMwwwRZCxn0b2CO-hxVy9OT-jpATezfihm-"
            />
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-brand/10 rounded-2xl -z-0"></div>
          </div>
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-neutral-800 mb-6 leading-tight">
              Vì sao nên chọn chúng tôi?
            </h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-brand text-white rounded-xl flex items-center justify-center shadow-md">
                  <Brain className="w-5 h-5" weight="bold" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-800 mb-1">Chẩn đoán hỗ trợ bởi AI</h4>
                  <p className="text-xs lg:text-sm text-neutral-500 leading-relaxed">
                    Hệ thống AI tiên tiến giúp phân tích bệnh án và hình ảnh y khoa nhanh chóng, đồng hành cùng bác sĩ đưa ra phác đồ tối ưu.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-brand text-white rounded-xl flex items-center justify-center shadow-md">
                  <Users className="w-5 h-5" weight="bold" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-800 mb-1">Hội chẩn cùng chuyên gia đầu ngành</h4>
                  <p className="text-xs lg:text-sm text-neutral-500 leading-relaxed">
                    Đội ngũ bác sĩ hơn 20 năm kinh nghiệm từ các bệnh viện lớn, thường xuyên cập nhật kiến thức y khoa quốc tế.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-brand text-white rounded-xl flex items-center justify-center shadow-md">
                  <ShieldCheck className="w-5 h-5" weight="bold" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-800 mb-1">Chuẩn an toàn JCI chuẩn Hoa Kỳ</h4>
                  <p className="text-xs lg:text-sm text-neutral-500 leading-relaxed">
                    Quy trình kiểm soát nhiễm khuẩn, chẩn đoán lâm sàng đạt kiểm định nghiêm ngặt, hướng tới sự an tâm tuyệt đối của người bệnh.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Patient Care Journey */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-neutral-800 mb-12 text-center">
          Hành Trình Chăm Sóc Sức Khỏe
        </h2>
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-[28px] left-[12%] right-[12%] h-0.5 border-t border-dashed border-neutral-300 -z-0"></div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-14 h-14 bg-white border-2 border-brand text-brand rounded-full flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
                <ChatCircleText className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-neutral-800 mb-1">1. Đăng ký tư vấn</h4>
              <p className="text-xs text-neutral-500 max-w-xs leading-relaxed">
                Đăng ký dễ dàng qua App/Web và kết nối trực tuyến với bác sĩ chuyên khoa.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-14 h-14 bg-white border-2 border-brand text-brand rounded-full flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
                <MagnifyingGlass className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-neutral-800 mb-1">2. Chẩn đoán chuyên sâu</h4>
              <p className="text-xs text-neutral-500 max-w-xs leading-relaxed">
                Thực hiện các xét nghiệm y tế hoặc nội soi thăm khám trực tiếp tại phòng khám.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-14 h-14 bg-white border-2 border-brand text-brand rounded-full flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
                <FirstAid className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-neutral-800 mb-1">3. Phác đồ điều trị</h4>
              <p className="text-xs text-neutral-500 max-w-xs leading-relaxed">
                Nhận phác đồ cá nhân hóa từ các chuyên gia y tế phối hợp phân tích thông minh.
              </p>
            </div>

            {/* Step 4 */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-14 h-14 bg-white border-2 border-brand text-brand rounded-full flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-neutral-800 mb-1">4. Theo dõi & Chăm sóc</h4>
              <p className="text-xs text-neutral-500 max-w-xs leading-relaxed">
                Tương tác liên tục qua cổng thông tin điện tử và thăm khám định kỳ từ xa.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-8 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-neutral-800 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden shadow-lg">
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#15803D_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl lg:text-3xl text-white font-bold mb-4 leading-tight">
              Sẵn sàng ưu tiên sức khỏe của bạn?
            </h2>
            <p className="font-sans text-xs lg:text-sm text-neutral-300 mb-8 leading-relaxed">
              Đặt lịch khám ngay hôm nay để nhận tư vấn từ các chuyên gia y khoa đầu ngành và trải nghiệm quy trình chăm sóc y tế toàn diện tại MediLink Global.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dat-lich" className="bg-brand text-white px-8 py-3 rounded-lg font-semibold text-sm hover:bg-primary-700 transition-all duration-200 flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Đặt lịch hẹn khám</span>
              </Link>
              <Link href="/contact" className="border border-neutral-500 text-white px-8 py-3 rounded-lg font-semibold text-sm hover:bg-white/10 transition-all duration-200 flex items-center justify-center gap-2">
                <Headset className="w-4 h-4" />
                <span>Liên hệ hỗ trợ</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesClient;
