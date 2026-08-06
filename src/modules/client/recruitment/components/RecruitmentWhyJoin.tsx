"use client";

import { motion } from "framer-motion";
import { COMPANY_VALUES } from "../data/recruitment.data";
import {
  fadeInUp,
  staggerContainer,
  scaleIn,
  sectionViewport,
} from "../animations";

export function RecruitmentWhyJoin() {
  return (
    <section className="py-20 bg-gradient-to-b from-charcoal-900 to-charcoal-800">
      <div className="container-luxury">
        <motion.div
          className="text-center mb-14"
          initial="hidden"
          whileInView="visible"
          viewport={sectionViewport}
          variants={fadeInUp}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Tại sao chọn <span className="text-gradient-gold">Sổ đỏ</span>?
          </h2>
          <p className="text-white/60 max-w-xl mx-auto">
            Chúng tôi cam kết tạo môi trường làm việc chuyên nghiệp, thu nhập
            xứng đáng và cơ hội phát triển không giới hạn
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={sectionViewport}
          variants={staggerContainer}
        >
          {COMPANY_VALUES.map((value) => (
            <motion.div
              key={value.label}
              variants={scaleIn}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-gold-400/30 transition-all duration-300"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gold-500/20 text-gold-400 mb-4">
                {value.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                {value.label}
              </h3>
              <p className="text-sm text-white/50 leading-relaxed">
                {value.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}