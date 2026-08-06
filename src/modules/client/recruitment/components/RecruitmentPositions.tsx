"use client";

import { motion } from "framer-motion";
import { POSITIONS } from "../data/recruitment.data";
import { RecruitmentPositionCard } from "./RecruitmentPositionCard";
import { fadeInUp, sectionViewport } from "../animations";

export function RecruitmentPositions() {
  return (
    <section id="vi-tri" className="scroll-mt-24">
      <motion.div
        className="mb-8"
        initial="hidden"
        whileInView="visible"
        viewport={sectionViewport}
        variants={fadeInUp}
      >
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
          Cơ hội nghề nghiệp
        </p>
        <h2 className="mb-3 text-3xl font-bold text-charcoal-900 md:text-4xl">
          Vị trí <span className="text-gradient-gold">đang tuyển dụng</span>
        </h2>
        <p className="max-w-2xl text-charcoal-900/60">
          Chọn vị trí phù hợp với năng lực và mục tiêu phát triển của bạn
        </p>
      </motion.div>

      <div className="space-y-6">
        {POSITIONS.map((position) => (
          <RecruitmentPositionCard key={position.id} position={position} />
        ))}
      </div>
    </section>
  );
}