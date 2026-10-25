"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck, Sparkles, Stethoscope, Users } from "lucide-react";

export const TRAINING_MODULES = [
  {
    icon: <Stethoscope className="w-6 h-6 text-emerald-600" />,
    title: "Kỹ năng chẩn đoán & Thực hành lâm sàng",
    desc: "Cập nhật các hướng dẫn điều trị mới nhất của Bộ Y tế và các hiệp hội y khoa quốc tế.",
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
    title: "Kiểm soát nhiễm khuẩn chuẩn JCI",
    desc: "Quy trình vô khuẩn, phân luồng bệnh nhân và an toàn phòng khám đa chi nhánh.",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-emerald-600" />,
    title: "Ứng dụng AI y khoa & Bệnh án điện tử",
    desc: "Khai thác tối ưu phần mềm quản trị phòng khám, hệ thống hỗ trợ chỉ định xét nghiệm.",
  },
  {
    icon: <Users className="w-6 h-6 text-emerald-600" />,
    title: "Giao tiếp y khoa & Trải nghiệm người bệnh",
    desc: "Nâng cao kỹ năng tư vấn, thấu cảm và giải thích phác đồ điều trị tận tâm.",
  },
];

export const TrainingModulesSection = () => {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="container-luxury">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Khung chương trình</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Các chuyên đề đào tạo trọng tâm
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Thiết kế khoa học kết hợp giữa lý thuyết y học chứng cứ và thực hành tình huống lâm sàng thực tế.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRAINING_MODULES.map((mon, i) => (
            <motion.div
              key={mon.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center mb-4">
                  {mon.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base mb-2">{mon.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{mon.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Cấp chứng chỉ hoàn thành</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
