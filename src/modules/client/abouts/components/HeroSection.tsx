"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Calendar } from "lucide-react";

export const HeroSection = () => {
  return (
    <section className="relative flex min-h-[480px] sm:min-h-[560px] items-center overflow-hidden bg-slate-900 text-white">
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1920&q=80"
          alt="Phòng khám Đa khoa VitaCare Clinic"
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
      </div>

      <div className="container-luxury relative z-10 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl space-y-4"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Hệ thống y tế chuẩn quốc tế
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase leading-tight text-white">
            Về Phòng khám <span className="text-emerald-400">VitaCare</span>
          </h1>
          <p className="text-xs sm:text-base leading-relaxed text-slate-300 max-w-xl">
            VitaCare Clinic là hệ thống phòng khám đa chuyên khoa hiện đại, kết hợp y học chứng cứ và giải pháp chuyển đổi số y tế, mang đến trải nghiệm chăm sóc sức khỏe toàn diện và chu đáo cho mọi gia đình.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/dat-lich"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition shadow-xs cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Đặt lịch khám ngay</span>
            </Link>
            <Link
              href="/dich-vu"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <span>Xem dịch vụ y tế</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
