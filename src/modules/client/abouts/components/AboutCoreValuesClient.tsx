"use client";
import React from "react";
import { motion, Variants } from "framer-motion";
import {
  GraduationCap,
  Lightbulb,
  MagnifyingGlass,
  TreeEvergreen,
  Quotes,
} from "@phosphor-icons/react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
};

const values = [
  {
    id: 1,
    icon: <GraduationCap weight="fill" className="text-2xl" />,
    label: "Chuyên môn",
    color: "#c9a227",
    bg: "bg-gold-500/20",
    title: "Chuyên môn",
    desc: "Đội ngũ kỹ sư, chuyên gia phần mềm và môi giới chuyên nghiệp, không ngừng nâng cao năng lực và cập nhật xu hướng ngành.",
  },
  {
    id: 2,
    icon: <Lightbulb weight="fill" className="text-2xl" />,
    label: "Đổi mới",
    color: "#a855f7",
    bg: "bg-purple-500/20",
    title: "Đổi mới",
    desc: "Tiên phong ứng dụng công nghệ mới vào bất động sản: AI, automation, data analytics và nền tảng số hóa tiên tiến.",
  },
  {
    id: 3,
    icon: <MagnifyingGlass weight="fill" className="text-2xl" />,
    label: "Minh bạch",
    color: "#22c55e",
    bg: "bg-green-500/20",
    title: "Minh bạch",
    desc: "Thông tin rõ ràng, quy trình chuẩn hóa, dữ liệu thị trường công khai giúp khách hàng yên tâm giao dịch.",
  },
  {
    id: 4,
    icon: <TreeEvergreen weight="fill" className="text-2xl" />,
    label: "Bền vững",
    color: "#f97316",
    bg: "bg-orange-500/20",
    title: "Bền vững",
    desc: "Phát triển dài hạn, xây dựng thị trường lành mạnh, hỗ trợ cộng đồng môi giới ổn định và bền vững.",
  },
];

const AboutCoreValuesClient = () => {
  return (
    <section className="w-full py-20 bg-charcoal-800 overflow-hidden">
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
            Giá trị cốt lõi
            <span className="w-6 h-px bg-gold-400" />
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Triết lý dẫn lối
          </h2>
          <p className="text-white/50 text-sm md:text-base max-w-xl mx-auto">
            Những giá trị cốt lõi định hướng mọi hoạt động của Môi giới Bất động sản Sổ đỏ
            trong hành trình phát triển thị trường bất động sản Việt Nam.
          </p>
          <motion.div
            className="w-16 h-1 bg-gradient-to-r from-gold-500 to-gold-300 mx-auto mt-4 rounded-full"
            initial={{ width: 0 }}
            whileInView={{ width: 64 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.8 }}
          />
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {values.map(({ id, icon, label, color, bg, title, desc }) => (
            <motion.div
              key={id}
              variants={scaleIn}
              whileHover={{ y: -10, scale: 1.02 }}
              className={`relative bg-charcoal-700/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:border-${color}/30 transition-all duration-300 flex flex-col`}
              style={{ borderColor: `${color}20` }}
            >
              <motion.div
                className="absolute top-0 left-4 right-4 h-0.5 rounded-full"
                style={{ backgroundColor: color }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 + id * 0.1, duration: 0.5 }}
              />

              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{ backgroundColor: `${color}20` }}
              >
                <span style={{ color }}>{icon}</span>
              </div>

              <div
                className="text-xs font-bold uppercase tracking-wider mb-2"
                style={{ color }}
              >
                {label}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                {title}
              </h3>
              <p className="text-white/50 text-sm leading-relaxed flex-1">
                {desc}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Quote Block */}
        <motion.div
          className="mt-16 text-center max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="bg-charcoal-700/30 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
            <Quotes weight="fill" className="w-10 h-10 text-gold-400/30 mx-auto mb-4" />
            <p className="text-white/70 text-base md:text-lg italic leading-relaxed">
              Môi giới Bất động sản Sổ đỏ tạo nên hệ sinh thái toàn diện — nơi
              công nghệ, truyền thông và nghề môi giới hội tụ, vì lợi ích của
              thị trường bất động sản Việt Nam.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutCoreValuesClient;
