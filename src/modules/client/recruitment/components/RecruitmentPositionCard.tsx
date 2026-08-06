"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaArrowRight,
  FaCheckCircle,
  FaClipboardList,
  FaGift,
  FaHandsHelping,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaUsers,
} from "react-icons/fa";
import type { Position } from "../types/recruitment.types";
import { fadeInUp, sectionViewport } from "../animations";

interface RecruitmentPositionCardProps {
  position: Position;
}

export function RecruitmentPositionCard({
  position,
}: RecruitmentPositionCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const hasDetails = !!position.details && position.details.length > 0;

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={sectionViewport}
      variants={fadeInUp}
      className="bg-white/80 backdrop-blur-sm border border-charcoal-900/10 rounded-3xl overflow-hidden hover:border-gold-500/40 shadow-lg shadow-charcoal-900/5 transition-all duration-300"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-white to-amber-50 p-5 sm:p-8 border-b border-charcoal-900/10">
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-start gap-4 sm:gap-6">
          {/* Icon */}
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gold-500/20 text-gold-400 shrink-0 mx-auto sm:mx-0"
          >
            {position.icon}
          </motion.div>
          {/* Info */}
          <div className="flex-1 min-w-0 w-full">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 justify-center sm:justify-start">
              {position.badge && (
                <span className="px-2.5 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-full uppercase">
                  {position.badge}
                </span>
              )}
            </div>
            <h3 className="text-lg sm:text-xl md:text-2xl text-center sm:text-left font-bold text-charcoal-900 mb-3">
              {position.title}
            </h3>
            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm items-center sm:items-start justify-center sm:justify-start">
              <span className="inline-flex items-center gap-2 text-charcoal-900/70">
                <FaUsers className="text-gold-400" /> {position.quantity}
              </span>
              <span className="inline-flex items-center gap-2 text-charcoal-900/70">
                <FaMoneyBillWave className="text-gold-400" /> {position.salary}
              </span>
              <span className="inline-flex items-center gap-2 text-charcoal-900/70">
                <FaMapMarkerAlt className="text-gold-400" /> {position.location}
              </span>
            </div>
          </div>
          {/* Button */}
          <div className="w-full sm:w-auto flex justify-center sm:justify-end mt-4 sm:mt-0">
            <a href="#dang-ky" className="btn-primary px-6 py-3 shrink-0 w-full sm:w-auto text-center flex items-center justify-center gap-2">
              Ứng tuyển
              <FaArrowRight className="text-sm" />
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 sm:p-8">
        <p className="text-charcoal-900/70 leading-relaxed mb-6 sm:mb-8 text-sm sm:text-base text-center sm:text-left">
          {position.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {/* Requirements */}
          <div>
            <h4 className="text-base sm:text-lg font-bold text-charcoal-900 mb-3 sm:mb-4 flex items-center gap-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <FaCheckCircle className="text-gold-400" />
              </div>
              Yêu cầu ứng viên
            </h4>
            <ul className="space-y-2 sm:space-y-3">
              {position.requirements.map((req) => (
                <li
                  key={req}
                  className="flex items-start gap-2 sm:gap-3 text-charcoal-900/60 text-sm"
                >
                  <FaCheckCircle className="text-gold-400 text-xs sm:text-sm mt-0.5 shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Benefits */}
          <div>
            <h4 className="text-base sm:text-lg font-bold text-charcoal-900 mb-3 sm:mb-4 flex items-center gap-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <FaGift className="text-gold-400" />
              </div>
              Quyền lợi
            </h4>
            <ul className="space-y-2 sm:space-y-3">
              {position.benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2 sm:gap-3 text-charcoal-900/60 text-sm"
                >
                  <FaHandsHelping className="text-gold-400 text-xs sm:text-sm mt-0.5 shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {hasDetails && (
          <div className="mt-8 sm:mt-10">
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowDetails((prev) => !prev)}
                aria-expanded={showDetails}
                className="inline-flex items-center gap-2 sm:gap-3 rounded-full border border-gold-400/40 bg-gold-500/10 px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-gold-400 transition-all hover:bg-gold-500/20 hover:text-gold-300"
              >
                <FaClipboardList />
                {showDetails ? "Ẩn chi tiết" : "Xem chi tiết"}
              </button>
            </div>

            <AnimatePresence initial={false}>
              {showDetails && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="mt-6 sm:mt-8">
                    <h4 className="text-base sm:text-lg font-bold text-charcoal-900 mb-4 sm:mb-5 flex items-center gap-2">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 flex items-center justify-center">
                        <FaClipboardList className="text-gold-400" />
                      </div>
                      Chi tiết quy trình
                    </h4>
                    <ol className="space-y-4 sm:space-y-5">
                      {position.details!.map((detail, idx) => (
                        <li
                          key={detail.id}
                          className="rounded-2xl border border-charcoal-900/10 bg-white/70 p-4 sm:p-5 shadow-sm"
                        >
                          <div className="flex items-start gap-2 sm:gap-3">
                            <span className="mt-0.5 flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full bg-gold-500/20 text-xs sm:text-sm font-bold text-gold-500">
                              {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm sm:text-base font-bold text-charcoal-900">
                                {detail.title}
                              </p>
                              {detail.content && (
                                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm leading-relaxed text-charcoal-900/70">
                                  {detail.content}
                                </p>
                              )}
                              {detail.items && detail.items.length > 0 && (
                                <ul className="mt-2 sm:mt-3 space-y-1.5 sm:space-y-2">
                                  {detail.items.map((item) => (
                                    <li
                                      key={`${detail.id}-${item}`}
                                      className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-charcoal-900/65"
                                    >
                                      <FaCheckCircle className="mt-0.5 shrink-0 text-xs text-gold-400" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}
