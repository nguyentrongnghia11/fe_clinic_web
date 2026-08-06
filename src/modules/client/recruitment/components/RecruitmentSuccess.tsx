"use client";

import { motion } from "framer-motion";
import { FaCheckCircle } from "react-icons/fa";

export function RecruitmentSuccess() {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="text-center py-10"
    >
      <div className="w-20 h-20 bg-gold-500/20 text-gold-400 rounded-full flex items-center justify-center mx-auto mb-6">
        <FaCheckCircle className="text-4xl" />
      </div>
      <h3 className="text-2xl font-bold text-white mb-3">
        Nộp hồ sơ thành công!
      </h3>
      <p className="text-white/60 max-w-sm mx-auto">
        Cảm ơn bạn đã quan tâm. Bộ phận tuyển dụng sẽ liên hệ với bạn trong thời
        gian sớm nhất.
      </p>
    </motion.div>
  );
}