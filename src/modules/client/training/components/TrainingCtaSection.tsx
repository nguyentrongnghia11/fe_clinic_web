"use client";

import Link from "next/link";
import { Award, Users } from "lucide-react";

export const TrainingCtaSection = () => {
  return (
    <section className="py-14 sm:py-18 bg-slate-900 text-white border-t border-slate-800">
      <div className="container-luxury text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
          <Award className="w-3.5 h-3.5" />
          Cơ hội nghề nghiệp tại VitaCare
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          Gia nhập đội ngũ y bác sĩ tài năng
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Chúng tôi luôn chào đón các bác sĩ, điều dưỡng và kỹ thuật viên y tế tâm huyết cùng đồng hành kiến tạo hệ thống phòng khám chất lượng cao.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer shadow-xs"
          >
            <Users className="w-4 h-4" />
            <span>Liên hệ hợp tác & đào tạo</span>
          </Link>
          <Link
            href="/about"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition cursor-pointer"
          >
            <span>Về chúng tôi</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
