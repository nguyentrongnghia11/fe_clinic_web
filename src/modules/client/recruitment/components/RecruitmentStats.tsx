"use client";

import { motion } from "framer-motion";
import { type ReactNode } from "react";
import {
  FaChartLine,
  FaStar,
  FaUsers,
  FaGraduationCap,
} from "react-icons/fa";
import {
  staggerContainer,
  scaleIn,
  sectionViewport,
} from "../animations";

const STATS: { value: string; label: string; icon: ReactNode }[] = [
  { value: "500+", label: "Giao dịch thành công", icon: <FaChartLine className="text-2xl" /> },
  { value: "1000+", label: "Khách hàng tin tưởng", icon: <FaStar className="text-2xl" /> },
  { value: "50+", label: "Nhân viên & CTV", icon: <FaUsers className="text-2xl" /> },
  { value: "8+", label: "Năm kinh nghiệm", icon: <FaGraduationCap className="text-2xl" /> },
];

export function RecruitmentStats() {
  return (
    <section className="py-16 bg-charcoal-800 border-y border-white/5">
      <div className="container-luxury">
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-8"
          initial="hidden"
          whileInView="visible"
          viewport={sectionViewport}
          variants={staggerContainer}
        >
          {STATS.map((stat) => (
            <motion.div
              key={stat.label}
              variants={scaleIn}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gold-500/20 text-gold-400 mb-4">
                {stat.icon}
              </div>
              <p className="text-3xl md:text-4xl font-bold text-gold-400 mb-1">
                {stat.value}
              </p>
              <p className="text-sm text-white/60">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}