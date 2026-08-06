"use client";
import React from "react";
import { motion, Variants } from "framer-motion";
import {
  Monitor,
  UsersThree,
  Lightning,
  Target,
  Certificate,
} from "@phosphor-icons/react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

const AboutPhilosophyClient = () => {
  return (
    <section className="w-full py-20 bg-gradient-to-b from-charcoal-900 to-charcoal-800 overflow-hidden">
      <div className="container-luxury">
        <motion.div
          className="text-center mb-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
        >
          <span className="inline-flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-widest mb-3">
            <span className="w-6 h-px bg-gold-400" />
            Triết lý hoạt động
            <span className="w-6 h-px bg-gold-400" />
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Sứ mệnh kép
          </h2>
          <motion.div
            className="w-16 h-1 bg-gradient-to-r from-gold-500 to-gold-300 mx-auto rounded-full"
            initial={{ width: 0 }}
            whileInView={{ width: 64 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.8 }}
          />
        </motion.div>

        {/* Dual Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
          {/* Left - PropTech */}
          <motion.div
            className="relative group"
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", damping: 18, stiffness: 70 }}
          >
            <div className="absolute -inset-2 bg-gradient-to-br from-gold-500/10 to-gold-500/5 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-gold-500/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gold-500/20 flex items-center justify-center">
                    <Monitor weight="fill" className="text-2xl text-gold-400" />
                  </div>
                  <img
                    src="/imgs/logo/Logo-full.png"
                    alt="Automation Land"
                    className="h-7 object-contain"
                  />
                </div>
                <span className="px-3 py-1 bg-gold-500/20 text-gold-400 text-xs font-bold rounded-full">
                  PropTech
                </span>
              </div>

              <h3 className="text-xl font-bold text-white mb-3">
                Môi giới Bất động sản Sổ đỏ
              </h3>
              <p className="text-white/50 text-sm leading-relaxed mb-6">
                Chúng tôi ứng dụng công nghệ vào môi giới bất động sản sổ đỏ,
                xây dựng nền tảng số hóa và hệ thống quản lý tin đăng giúp khách
                hàng tìm kiếm, đăng tin và giao dịch BĐS sổ đỏ nhanh chóng, minh bạch.
              </p>

              <div className="space-y-3">
                {[
                  { icon: <Lightning weight="fill" />, label: "Đăng tin nhanh chóng" },
                  { icon: <Target weight="fill" />, label: "Phần mềm & dữ liệu BĐS sổ đỏ" },
                  { icon: <Certificate weight="fill" />, label: "Marketing thông minh" },
                ].map(({ icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 text-sm text-white/70"
                  >
                    <div className="w-7 h-7 bg-gold-500/20 rounded-lg flex items-center justify-center text-gold-400 shrink-0">
                      {icon}
                    </div>
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right - Community */}
          <motion.div
            className="relative group"
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", damping: 18, stiffness: 70, delay: 0.1 }}
          >
            <div className="absolute -inset-2 bg-gradient-to-br from-gold-500/10 to-gold-500/5 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-gold-500/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gold-500/20 flex items-center justify-center">
                    <UsersThree weight="fill" className="text-2xl text-gold-400" />
                  </div>
                  <img
                    src="/imgs/logo/Logo-full.png"
                    alt="Bất động sản sổ đỏ"
                    className="h-7 object-contain"
                  />
                </div>
                <span className="px-3 py-1 bg-gold-500/20 text-gold-400 text-xs font-bold rounded-full">
                  Hiệp hội
                </span>
              </div>

              <h3 className="text-xl font-bold text-white mb-3">
                Chuyên nghiệp hóa nghề môi giới
              </h3>
              <p className="text-white/50 text-sm leading-relaxed mb-6">
                VARS đại diện cho cộng đồng môi giới BĐS Việt Nam, nâng cao tiêu
                chuẩn nghề nghiệp, bảo vệ quyền lợi hội viên và xây dựng thị
                trường minh bạch, bền vững.
              </p>

              <div className="space-y-3">
                {[
                  { icon: <Certificate weight="fill" />, label: "Đào tạo & chứng nhận" },
                  { icon: <UsersThree weight="fill" />, label: "Kết nối cộng đồng" },
                  { icon: <Target weight="fill" />, label: "Bảo vệ quyền lợi" },
                ].map(({ icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 text-sm text-white/70"
                  >
                    <div className="w-7 h-7 bg-gold-500/20 rounded-lg flex items-center justify-center text-gold-400 shrink-0">
                      {icon}
                    </div>
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Tagline */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-4 bg-charcoal-700/30 backdrop-blur-sm border border-white/10 rounded-2xl px-8 py-5">
            <img
              src="/imgs/logo/Logo-full.png"
              alt="Bất động sản sổ đỏ"
              className="h-6 object-contain"
            />
            <span className="text-white/20 text-2xl font-light">+</span>
            <img
              src="/imgs/logo/Logo-full.png"
              alt="Bất động sản sổ đỏ"
              className="h-6 object-contain"
            />
            <span className="hidden md:inline text-white/40 mx-2">—</span>
            <span className="hidden md:inline text-sm text-white/60 font-medium italic">
              Công nghệ kết nối — Thị trường phát triển
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutPhilosophyClient;
