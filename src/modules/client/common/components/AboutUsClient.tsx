"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { FaArrowRight, FaHandshake, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import {
  Buildings,
  ChartLineUp,
  UsersThree,
  Trophy,
  Target,
  Heart,
} from "@phosphor-icons/react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
};

const stats = [
  { value: 1000, suffix: "+", label: "Hội viên môi giới", icon: <UsersThree weight="fill" className="text-2xl" /> },
  { value: 50, suffix: "+", label: "Chi hội toàn quốc", icon: <Buildings weight="fill" className="text-2xl" /> },
  { value: 5000, suffix: "+", label: "Giao dịch thành công", icon: <ChartLineUp weight="fill" className="text-2xl" /> },
  { value: 10, suffix: "+", label: "Năm kinh nghiệm", icon: <Trophy weight="fill" className="text-2xl" /> },
];

function useCountUp(target: number) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        let n = 0;
        const step = Math.ceil(target / 60);
        const timer = setInterval(() => {
          n += step;
          if (n >= target) {
            el.textContent = target.toString();
            clearInterval(timer);
          } else {
            el.textContent = n.toString();
          }
        }, 16);
        obs.disconnect();
      },
      { threshold: 0.4 },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return ref;
}

function StatCounter({ value, suffix, label, icon }: { value: number; suffix: string; label: string; icon: React.ReactNode }) {
  const ref = useCountUp(value);
  return (
    <motion.div
      className="bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 text-center hover:border-gold-400/30 hover:bg-charcoal-700/70 transition-all duration-300"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -5 }}
    >
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gold-500/20 flex items-center justify-center text-gold-400">
        {icon}
      </div>
      <div className="text-3xl md:text-4xl font-black text-white mb-1">
        <span ref={ref}>0</span>
        {suffix}
      </div>
      <p className="text-white/50 text-sm">{label}</p>
    </motion.div>
  );
}

const AboutUsClient = () => {
  return (
    <div className="w-full bg-charcoal-900">
      {/* ── Hero Section ── */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-charcoal-900" />
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80"
            alt="Bất động sản sổ đỏ"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-gold-500/15 rounded-full blur-[150px] animate-pulse-slow" />
          <div className="absolute bottom-1/3 left-1/4 w-[500px] h-[500px] bg-gold-400/10 rounded-full blur-[120px] animate-pulse-slow animation-delay-1000" />
        </div>

        <div className="container-luxury relative z-10 py-20">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            {/* Badge */}
            <motion.div
              variants={scaleIn}
              className="inline-flex items-center gap-3 mb-8 px-6 py-3 rounded-full bg-gold-500/10 backdrop-blur-sm border border-gold-400/30"
            >
              <Buildings weight="fill" className="text-gold-400 text-xl" />
              <span className="text-gold-300 text-sm font-bold tracking-wider uppercase">
                Về chúng tôi
              </span>
            </motion.div>

            {/* Logo */}
            <motion.div
              variants={scaleIn}
              className="relative inline-block mb-8"
            >
              <div className="absolute -inset-4 bg-gold-500/10 rounded-3xl blur-xl" />
              <img
                src="/imgs/logo/Logo-full.png"
                alt="Bất động sản sổ đỏ"
                className="relative w-44 md:w-56 h-auto object-contain mx-auto"
              />
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-tight"
            >
              Công Nghệ & Truyền Thông
              <br />
              <span className="bg-gradient-to-r from-gold-300 via-gold-400 to-amber-400 bg-clip-text text-transparent">
                Bất Động Sản Việt Nam
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto leading-relaxed"
            >
              Nền tảng môi giới bất động sản sổ đỏ uy tín, pháp lý minh bạch,
              <br className="hidden md:block" />
              kết nối nhà đầu tư trên toàn quốc.
            </motion.p>
          </motion.div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" className="w-full">
            <path
              d="M0 80L48 69.3C96 59 192 37 288 32C384 27 480 37 576 48C672 59 768 69 864 64C960 59 1056 37 1152 32C1248 27 1344 37 1392 42.7L1440 48V80H1392C1344 80 1248 80 1152 80C1056 80 960 80 864 80C768 80 672 80 576 80C480 80 384 80 288 80C192 80 96 80 48 80H0Z"
              fill="#1c1917"
            />
          </svg>
        </div>
      </section>

      {/* ── Company Info Section ── */}
      <section className="py-16 bg-charcoal-800">
        <div className="container-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center max-w-5xl mx-auto">
            {/* Left - Company Card */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-3xl overflow-hidden"
            >
              <div className="h-1.5 bg-gradient-to-r from-gold-500 to-gold-300" />
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gold-500/20 flex items-center justify-center">
                    <Buildings weight="fill" className="text-2xl text-gold-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gold-400 uppercase tracking-wider mb-1">
                      Công ty CP Môi giới
                    </p>
                    <img
                      src="/imgs/logo/Logo-full.png"
                      alt="Bất động sản sổ đỏ"
                      className="h-6 object-contain"
                    />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-3">
                  Môi giới Bất động sản Sổ đỏ
                </h3>
                <p className="text-white/50 text-sm leading-relaxed mb-6">
                  Nền tảng môi giới bất động sản sổ đỏ uy tín hàng đầu Việt Nam,
                  chuyên kết nối mua bán, đăng tin và tư vấn đầu tư bất động sản
                  có sổ đỏ rõ ràng, pháp lý minh bạch.
                </p>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 rounded-lg bg-gold-500/20 flex items-center justify-center">
                      <FaMapMarkerAlt className="text-gold-400 text-sm" />
                    </div>
                    <div>
                      <span className="text-white/30 text-xs">Địa chỉ</span>
                      <p className="text-white/70">337 Tên Lửa, P. Bình Trị Đông B, Q. Bình Tân, TP.HCM</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 rounded-lg bg-gold-500/20 flex items-center justify-center">
                      <FaPhoneAlt className="text-gold-400 text-sm" />
                    </div>
                    <div>
                      <span className="text-white/30 text-xs">Hotline</span>
                      <p className="text-white/70">0938 605 657</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-charcoal-900 font-bold rounded-xl hover:bg-gold-400 transition-colors"
                  >
                    Liên hệ ngay
                    <FaArrowRight className="text-sm" />
                  </Link>
                  <Link
                    href="/posts"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/20 text-white font-bold rounded-xl hover:bg-white/10 transition-colors"
                  >
                    Tin tức
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Right - Stats */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-2 gap-4"
            >
              {stats.map((s) => (
                <StatCounter
                  key={s.label}
                  value={s.value}
                  suffix={s.suffix}
                  label={s.label}
                  icon={s.icon}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUsClient;
