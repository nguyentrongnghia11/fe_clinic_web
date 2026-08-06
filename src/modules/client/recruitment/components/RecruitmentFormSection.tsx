"use client";

import { motion } from "framer-motion";
import { FaPaperPlane } from "react-icons/fa";
import { RecruitmentForm } from "./RecruitmentForm";
import { RecruitmentSuccess } from "./RecruitmentSuccess";
import { useRecruitmentForm } from "../hooks/useRecruitmentForm";
import { fadeInUp, sectionViewport } from "../animations";

export function RecruitmentFormSection() {
  const form = useRecruitmentForm();

  return (
    <section id="dang-ky" className="py-20 bg-cream-gradient scroll-mt-24">
      <div className="container-luxury">
        <motion.div
          className="max-w-2xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={sectionViewport}
          variants={fadeInUp}
        >
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-charcoal-900 mb-4">
              Ứng tuyển <span className="text-gradient-gold">ngay hôm nay</span>
            </h2>
            <p className="text-charcoal-900/60">
              Để lại thông tin, bộ phận nhân sự sẽ liên hệ tư vấn trực tiếp cho
              bạn
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm border border-charcoal-900/10 rounded-3xl overflow-hidden shadow-xl shadow-charcoal-900/5">
            <div className="bg-gradient-to-r from-gold-500/20 to-gold-600/10 p-6 border-b border-white/5">
              <h3 className="text-xl font-bold text-charcoal-900 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gold-500/20 flex items-center justify-center">
                  <FaPaperPlane className="text-gold-400" />
                </div>
                Form đăng ký ứng tuyển
              </h3>
            </div>

            <div className="p-8">
              {form.submitted ? (
                <RecruitmentSuccess />
              ) : (
                <RecruitmentForm
                  formData={form.formData}
                  sending={form.sending}
                  cvFile={form.cvFile}
                  onChange={form.handleChange}
                  onCvChange={form.handleCvChange}
                  onSubmit={form.handleSubmit}
                />
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
