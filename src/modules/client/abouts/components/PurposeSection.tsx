"use client";

import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, HeartHandshake, Stethoscope } from "lucide-react";

const VALUES = [
  {
    icon: Stethoscope,
    title: "Chuyên môn vững vàng",
    description: "Đội ngũ bác sĩ từ các bệnh viện tuyến đầu với hơn 20 năm kinh nghiệm trực tiếp thăm khám.",
  },
  {
    icon: Sparkles,
    title: "Tiên phong công nghệ",
    description: "Ứng dụng mô hình AI y khoa hỗ trợ chẩn đoán hình ảnh và hệ thống bệnh án điện tử liền mạch.",
  },
  {
    icon: ShieldCheck,
    title: "Chuẩn kiểm soát nhiễm khuẩn",
    description: "Hệ thống phòng khám đạt tiêu chuẩn vô trùng khắt khe, an toàn tuyệt đối cho người bệnh.",
  },
  {
    icon: HeartHandshake,
    title: "Tận tâm & Nhân văn",
    description: "Lấy bệnh nhân làm trung tâm, tư vấn phác đồ trung thực, thấu hiểu và đồng hành lâu dài.",
  },
];

export const PurposeSection = () => (
  <section className="border-y border-slate-200 bg-slate-50 py-12 sm:py-16">
    <div className="container-luxury">
      <div className="mx-auto max-w-2xl text-center space-y-2 mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Giá trị cốt lõi</span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Cam kết chất lượng dịch vụ y tế
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Bốn trụ cột tạo dựng uy tín và sự tin tưởng của hàng vạn bệnh nhân cùng gia đình qua nhiều năm.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map(({ icon: Icon, title, description }, index) => (
          <motion.article
            key={title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.06 }}
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-shadow"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Icon className="w-5 h-5" />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{description}</p>
          </motion.article>
        ))}
      </div>
    </div>
  </section>
);
