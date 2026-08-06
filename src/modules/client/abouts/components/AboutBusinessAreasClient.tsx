"use client";
import React from "react";
import { motion, Variants } from "framer-motion";
import {
  Desktop,
  SpeakerHigh,
  GraduationCap,
  Handshake,
  Shield,
  Buildings,
} from "@phosphor-icons/react";

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } },
};

const areas = [
  {
    id: 1,
    title: "Công nghệ PropTech",
    tag: "Công nghệ",
    tagColor: "#c9a227",
    icon: <Desktop weight="fill" className="text-xl" />,
    img: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=800&q=80",
    points: [
      "Phát triển phần mềm & hệ thống BDS",
      "Tự động hóa quy trình vận hành",
      "Nền tảng số hóa dữ liệu thị trường",
      "Marketing Automation & CRM",
    ],
    desc: "Xây dựng hệ sinh thái PropTech toàn diện, ứng dụng AI và dữ liệu lớn vào phân tích và vận hành bất động sản.",
  },
  {
    id: 2,
    title: "Truyền thông & Marketing",
    tag: "Truyền thông",
    tagColor: "#a855f7",
    icon: <SpeakerHigh weight="fill" className="text-xl" />,
    img: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=800&q=80",
    points: [
      "Quảng cáo & branding dự án BDS",
      "Sản xuất nội dung chuyên nghiệp",
      "Nghiên cứu thị trường & phân tích",
      "Chiến dịch digital marketing",
    ],
    desc: "Định vị thương hiệu, xây dựng chiến lược truyền thông đa kênh giúp dự án bất động sản tiếp cận đúng khách hàng mục tiêu.",
  },
  {
    id: 3,
    title: "Đào tạo & Chứng nhận",
    tag: "Đào tạo",
    tagColor: "#f97316",
    icon: <GraduationCap weight="fill" className="text-xl" />,
    img: "https://images.unsplash.com/photo-1524178232363-1fb2b075b4b5?auto=format&fit=crop&w=800&q=80",
    points: [
      "Khóa đào tạo môi giới chuyên nghiệp",
      "Cấp chứng chỉ hành nghề",
      "Hội thảo chuyên đề thị trường",
      "Cập nhật pháp luật BDS",
    ],
    desc: "VARS tổ chức các khóa đào tạo, hội thảo nhằm nâng cao trình độ chuyên môn, kỹ năng nghiệp vụ cho đội ngũ môi giới toàn quốc.",
  },
  {
    id: 4,
    title: "Kết nối & Hợp tác",
    tag: "Kết nối",
    tagColor: "#ef4444",
    icon: <Handshake weight="fill" className="text-xl" />,
    img: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80",
    points: [
      "Mạng lưới 50+ chi hội toàn quốc",
      "Kết nối hội viên & doanh nghiệp",
      "Hợp tác quốc tế môi giới",
      "Chia sẻ nguồn hàng & thông tin",
    ],
    desc: "Xây dựng cộng đồng môi giới đoàn kết, kết nối các hội viên, chi hội trên toàn quốc tạo cơ hội hợp tác kinh doanh.",
  },
  {
    id: 5,
    title: "Bảo vệ quyền lợi",
    tag: "Bảo vệ",
    tagColor: "#22c55e",
    icon: <Shield weight="fill" className="text-xl" />,
    img: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=800&q=80",
    points: [
      "Bảo vệ quyền lợi hội viên",
      "Đại diện trước cơ quan nhà nước",
      "Hoàn thiện khung pháp lý BDS",
      "Tư vấn pháp luật chuyên nghiệp",
    ],
    desc: "VARS đại diện và bảo vệ quyền lợi hợp pháp của hội viên, là tiếng nói chung của ngành trước cơ quan quản lý nhà nước.",
  },
  {
    id: 6,
    title: "Tư vấn & Môi giới BDS",
    tag: "Bất động sản",
    tagColor: "#06b6d4",
    icon: <Buildings weight="fill" className="text-xl" />,
    img: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    points: [
      "Tư vấn đầu tư bất động sản",
      "Môi giới & kinh doanh BDS",
      "Định giá & thẩm định dự án",
      "Hỗ trợ pháp lý giao dịch",
    ],
    desc: "Cung cấp dịch vụ tư vấn, môi giới bất động sản chuyên nghiệp, kết hợp công nghệ giúp khách hàng đưa ra quyết định đầu tư đúng đắn.",
  },
];

const AboutBusinessAreasClient = () => {
  return (
    <section className="w-full py-20 bg-charcoal-800 overflow-hidden">
      <div className="container-luxury">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-widest mb-3">
            <span className="w-6 h-px bg-gold-400" />
            Lĩnh vực hoạt động
            <span className="w-6 h-px bg-gold-400" />
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Hệ sinh thái toàn diện
          </h2>
          <p className="text-white/50 text-sm md:text-base max-w-xl mx-auto">
            Sự kết hợp giữa công nghệ, môi giới chuyên nghiệp và nền tảng số hóa
            tạo nên hệ sinh thái bất động sản sổ đỏ hoàn chỉnh.
          </p>
          <motion.div
            className="w-16 h-1 bg-gradient-to-r from-gold-500 to-gold-300 mx-auto mt-4 rounded-full"
            initial={{ width: 0 }}
            whileInView={{ width: 64 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.8 }}
          />
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {areas.map(({ id, title, tag, tagColor, icon, img, points, desc }) => (
            <motion.article
              key={id}
              variants={cardVariants}
              whileHover={{ y: -8 }}
              className="group bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-gold-400/30 hover:shadow-xl hover:shadow-gold-500/10 transition-all duration-300 flex flex-col"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={img}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/40 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span
                    className="inline-flex items-center gap-1.5 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm"
                    style={{ backgroundColor: `${tagColor}cc` }}
                  >
                    {icon}
                    {tag}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="inline-flex text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm bg-charcoal-900/80">
                    BĐS Sổ đỏ
                  </span>
                </div>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-base font-bold text-white mb-2">
                  {title}
                </h3>
                <p className="text-white/50 text-xs leading-relaxed mb-4 flex-1">
                  {desc}
                </p>
                <ul className="space-y-1.5 mb-4">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs text-white/60"
                    >
                      <svg
                        className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gold-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {point}
                    </li>
                  ))}
                </ul>
                <div
                  className="flex items-center gap-1.5 text-xs font-semibold mt-auto pt-3 border-t border-white/10"
                  style={{ color: tagColor }}
                >
                  <span>Tìm hiểu thêm</span>
                  <motion.svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    animate={{ x: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </motion.svg>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default AboutBusinessAreasClient;
