"use client";
import React from "react";
import { motion, Variants } from "framer-motion";
import {
  UsersThree,
  Globe,
  Handshake,
} from "@phosphor-icons/react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

const stats = [
  { value: "50+", label: "Chi hội" },
  { value: "1000+", label: "Hội viên" },
  { value: "30+", label: "Tỉnh / Thành phố" },
];

const items = [
  {
    id: 1,
    title: "Cộng đồng môi giới",
    color: "#c9a227",
    bg: "bg-gold-500/20",
    icon: <UsersThree weight="fill" className="text-2xl" />,
    desc: "VARS xây dựng cộng đồng môi giới bất động sản đoàn kết, nối các thành viên chia sẻ kinh nghiệm, hỗ trợ lẫn nhau và cùng phát triển nghề nghiệp.",
  },
  {
    id: 2,
    title: "Hợp tác quốc tế",
    color: "#a855f7",
    bg: "bg-purple-500/20",
    icon: <Globe weight="fill" className="text-2xl" />,
    desc: "VARS mở rộng hợp tác với các tổ chức môi giới quốc tế, đưa cộng đồng môi giới Việt Nam tiếp cận xu hướng và chuẩn mực nghề nghiệp thế giới.",
  },
  {
    id: 3,
    title: "Đối tác chiến lược",
    color: "#f97316",
    bg: "bg-orange-500/20",
    icon: <Handshake weight="fill" className="text-2xl" />,
    desc: "VARS hợp tác với các hiệp hội, doanh nghiệp bất động sản hàng đầu, các cơ quan quản lý nhà nước nhằm xây dựng thị trường minh bạch và bền vững.",
  },
];

const AboutCommunityClient = () => {
  return (
    <section className="w-full py-20 bg-gradient-to-b from-charcoal-800 to-charcoal-900 overflow-hidden">
      <div className="container-luxury">
        <motion.div
          className="text-center mb-14"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
        >
          <span className="inline-flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-widest mb-3">
            <span className="w-6 h-px bg-gold-400" />
            Cộng đồng
            <span className="w-6 h-px bg-gold-400" />
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Cộng đồng Môi giới Bất động sản Sổ đỏ
          </h2>
          <p className="text-white/50 text-sm md:text-base max-w-xl mx-auto">
            Chúng tôi quy tụ cộng đồng môi giới bất động sản sổ đỏ Việt Nam, kết
            nối chuyên gia từ Bắc đến Nam vì sự phát triển chung của ngành.
          </p>
          <motion.div
            className="w-16 h-1 bg-gradient-to-r from-gold-500 to-gold-300 mx-auto mt-4 rounded-full"
            initial={{ width: 0 }}
            whileInView={{ width: 64 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.8 }}
          />
        </motion.div>

        <div className="max-w-6xl mx-auto">
          {/* Main Banner */}
          <motion.div
            className="relative rounded-2xl overflow-hidden mb-12"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", damping: 20, stiffness: 80 }}
          >
            <img
              src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
              alt="Cộng đồng Môi giới Bất động sản Sổ đỏ"
              className="w-full h-72 md:h-80 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/50 to-transparent" />
            <div className="absolute top-4 left-4 flex items-center gap-3">
              <img
                src="/imgs/logo/Logo-full.png"
                alt="Bất động sản sổ đỏ"
                className="h-10 object-contain drop-shadow-lg"
              />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
              <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-white">
                {stats.map(({ value, label }, index) => (
                  <motion.div
                    key={label}
                    className="text-center"
                    initial={{ scale: 0.5, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + index * 0.1, type: "spring" }}
                  >
                    <div className="text-3xl md:text-4xl font-bold text-gold-400 mb-0.5">
                      {value}
                    </div>
                    <div className="text-sm text-white/60">{label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {items.map(({ id, title, color, bg, icon, desc }, idx) => (
              <motion.div
                key={id}
                className="bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:border-gold-400/30 transition-all duration-300"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
              >
                <motion.div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: `${color}20` }}
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <span style={{ color }}>{icon}</span>
                </motion.div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {title}
                  </h3>
                  <p className="text-white/50 text-sm leading-relaxed">
                    {desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutCommunityClient;
