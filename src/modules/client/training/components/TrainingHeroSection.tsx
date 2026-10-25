"use client";

import { motion, Variants } from "framer-motion";
import { GraduationCap } from "lucide-react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const STATS = [
  { value: "1.200+", label: "Giờ đào tạo CME mỗi năm" },
  { value: "100%", label: "Bác sĩ & Điều dưỡng đạt chuẩn" },
  { value: "20+", label: "Chuyên đề hội thảo y khoa" },
  { value: "15+", label: "Chuyên gia tuyến đầu thỉnh giảng" },
];

export const TrainingHeroSection = () => {
  return (
    <section className="relative min-h-[500px] sm:min-h-[580px] flex items-center overflow-hidden bg-slate-900 text-white">
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=80"
          alt="Đào tạo Y khoa liên tục VitaCare"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
      </div>

      <div className="container-luxury relative z-10 py-16 sm:py-24">
        <motion.div
          className="max-w-3xl space-y-4"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <GraduationCap className="w-4 h-4" />
            <span>Chương trình Đào tạo Y khoa Liên tục (CME)</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
            Phát triển năng lực <br />
            <span className="text-emerald-400">Chuyên môn y tế chuẩn mực</span>
          </h1>

          <p className="text-xs sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            VitaCare Clinic cam kết chuẩn hóa và nâng cao năng lực lâm sàng cho toàn bộ đội ngũ y bác sĩ, điều dưỡng thông qua các khóa huấn luyện chuyên sâu định kỳ.
          </p>

          {/* Stats */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/10">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-xl sm:text-2xl font-black text-emerald-400">{stat.value}</p>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-snug">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
