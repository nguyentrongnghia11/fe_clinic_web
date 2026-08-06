"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

type QuickTool = {
  id: string;
  label: string;
  href: string;
  image: string;
  iconWrapClass: string;
};

const QUICK_TOOLS: QuickTool[] = [
  {
    id: "mua-nha-phu-hop",
    label: "Mua nhà phù hợp",
    href: "/tien-ich/mua-nha-phu-hop",
    image: "/imgs/icons/nha.jpg",
    iconWrapClass: "bg-gold-100",
  },
  {
    id: "tinh-lai-vay",
    label: "Tính lãi vay",
    href: "/tien-ich/tinh-lai-vay",
    image: "/imgs/icons/lai-vay.jpg",
    iconWrapClass: "bg-blue-100",
  },
  {
    id: "phi-khi-mua-nha",
    label: "Phí khi mua nhà",
    href: "/tien-ich/chi-phi-mua-nha",
    image: "/imgs/icons/chi-phi.jpg",
    iconWrapClass: "bg-amber-100",
  },
  {
    id: "xem-tuoi-xay-nha",
    label: "Xem tuổi xây nhà",
    href: "/tien-ich/xem-tuoi-xay-nha",
    image: "/imgs/icons/xem-tuoi.jpg",
    iconWrapClass: "bg-cyan-100",
  },
  {
    id: "bang-gia",
    label: "Bảng giá",
    href: "/tien-ich/bang-gia",
    image: "/imgs/icons/bang-gia.jpg",
    iconWrapClass: "bg-orange-100",
  },
  {
    id: "tinh-lai-suat",
    label: "Tính lãi suất",
    href: "/tien-ich/tinh-lai-suat",
    image: "/imgs/icons/lai-xuat.jpg",
    iconWrapClass: "bg-purple-100",
  },
  {
    id: "tinh-thue-bds",
    label: "Tính Thuế BĐS",
    href: "/tien-ich/tinh-thue-bds",
    image: "/imgs/icons/tinh-thue.jpg",
    iconWrapClass: "bg-emerald-100",
  },
  {
    id: "hop-dong",
    label: "Hợp đồng",
    href: "/tien-ich/hop-dong",
    image: "/imgs/icons/hop-dong.jpg",
    iconWrapClass: "bg-rose-100",
  },
  {
    id: "cai-tao",
    label: "Cải tạo",
    href: "/tien-ich/cai-tao",
    image: "/imgs/icons/cai-tao.jpg",
    iconWrapClass: "bg-indigo-100",
  },
  {
    id: "phap-ly",
    label: "Pháp lý",
    href: "/tien-ich/phap-ly",
    image: "/imgs/icons/phap-ly.jpg",
    iconWrapClass: "bg-sky-100",
  },
  {
    id: "dinh-gia",
    label: "Định giá",
    href: "/tien-ich/dinh-gia",
    image: "/imgs/icons/dinh-gia.jpg",
    iconWrapClass: "bg-teal-100",
  },
  {
    id: "ket-noi",
    label: "Kết nối",
    href: "/tien-ich/ket-noi",
    image: "/imgs/icons/la-ban.png",
    iconWrapClass: "bg-pink-100",
  },
];

const TABS = [
  { id: "cong-cu", label: "Công cụ" },
  { id: "tai-lieu", label: "Tài liệu" },

] as const;

type TabId = (typeof TABS)[number]["id"];

const QuickToolsClient = () => {
  const [activeTab, setActiveTab] = useState<TabId>("cong-cu");

  return (
    <section className=" bg-cream-gradient w-full -mt-8 relative z-20 px-4 pb-8 pt-10">
      <motion.div
        className="max-w-6xl mx-auto bg-white rounded-2xl shadow-luxury border border-neutral-100/50 px-6 py-6"
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.5 }}
      >
        {/* Tab header */}
        <div className="flex items-center gap-6 border-b border-neutral-100 mb-5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? "text-charcoal-800"
                  : "text-neutral-400 hover:text-neutral-600"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.span
                  layoutId="quick-tools-tab-indicator"
                  className="absolute left-0 right-0 -bottom-px h-0.5 bg-gold-500 rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "cong-cu" ? (
            <motion.div
              key="cong-cu"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            >
              {QUICK_TOOLS.map((tool, index) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Link
                    href={tool.href}
                    className="flex flex-col items-center text-center gap-2 group"
                  >
                    <span
                      className={`flex items-center justify-center w-14 h-14 rounded-2xl shrink-0 overflow-hidden transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg ${tool.iconWrapClass}`}
                    >
                      <img
                        src={tool.image}
                        alt={tool.label}
                        className="w-full h-full object-cover"
                      />
                    </span>
                    <span className="font-semibold text-charcoal-800 text-xs sm:text-sm group-hover:text-gold-600 transition-colors leading-tight">
                      {tool.label}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="tai-lieu"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="py-6 text-center text-sm text-neutral-400"
            >
              Tài liệu đang được cập nhật, vui lòng quay lại sau.
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};

export default QuickToolsClient;