"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "@phosphor-icons/react";

type Location = {
  city: string;
  count: string;
  image: string;
  href: string;
  size: "large" | "small";
};

const locations: Location[] = [
  {
    city: "TP. Hồ Chí Minh",
    count: "63.858 tin đăng",
    image: "https://vnn-imgs-f.vgcloud.vn/2020/06/30/13/dji-0540.jpg",
    href: "/property?city=ho-chi-minh",
    size: "large",
  },
  {
    city: "Hà Nội",
    count: "32.698 tin đăng",
    image: "https://hoanghamobile.com/tin-tuc/wp-content/uploads/2024/04/anh-ha-noi.jpg",
    href: "/property?city=ha-noi",
    size: "small",
  },
  {
    city: "Đà Nẵng",
    count: "8.412 tin đăng",
    image: "https://img5.thuthuatphanmem.vn/uploads/2022/01/13/hinh-anh-thanh-pho-da-nang-ve-dem-dep_024513140.jpg",
    href: "/property?city=da-nang",
    size: "small",
  },
  {
    city: "Bình Dương",
    count: "5.230 tin đăng",
    image: "https://cdn-media.sforum.vn/storage/app/media/ctvseo_MH/%E1%BA%A3nh%20b%C3%ACnh%20d%C6%B0%C6%A1ng/anh-dep-binh-duong-thumbnail.jpg",
    href: "/property?city=binh-duong",
    size: "small",
  },
  {
    city: "Đồng Nai",
    count: "4.187 tin đăng",
    image: "https://baodongnai.com.vn/dataimages/202301/original/images2508974_30_1.jpg",
    href: "/property?city=dong-nai",
    size: "small",
  },
];

const SmallCard = ({ loc }: { loc: Location }) => (
  <Link
    href={loc.href}
    className="
      group relative block shrink-0 overflow-hidden cursor-pointer
      rounded-xl md:rounded-2xl shadow-md hover:shadow-2xl transition-shadow duration-300
      w-[75vw] sm:w-[55vw] md:w-auto snap-start
    "
  >
    <motion.img
      src={loc.image}
      alt={loc.city}
      className="absolute inset-0 w-full h-full object-cover"
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    />
    <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/30 to-transparent" />
    <div className="relative z-10 h-full min-h-[180px] md:min-h-[200px] p-4 md:p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-white text-base md:text-lg font-bold leading-tight drop-shadow-md">
            {loc.city}
          </h3>
          <p className="text-white/90 text-[12px] md:text-[13px] mt-1 font-medium">
            {loc.count}
          </p>
        </div>
        <span className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm group-hover:bg-white/25 transition-colors shrink-0">
          <ArrowUpRight
            size={14}
            className="text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
      <div className="mt-auto hidden md:flex items-center gap-1.5 text-white/90 group-hover:text-white text-[13px] font-semibold">
        Khám phá
        <ArrowUpRight
          size={15}
          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </div>
    </div>
  </Link>
);

const BDSTheoDiaDiem = () => {
  const hero = locations.find((l) => l.size === "large")!;
  const smalls = locations.filter((l) => l.size === "small");

  return (
    <section className="py-12 md:py-20 bg-white bg-cream-gradient">
      <div className="max-w-[1200px] mx-auto px-4">
        {/* Title */}
        <div className="mb-6 md:mb-8">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-charcoal-800 uppercase tracking-wide mb-4 leading-tight text-center md:text-left">
            Bất động sản sổ đỏ toàn quốc
          </h2>
        </div>

        {/* HERO — TP.HCM (full width mobile, hero bên trái + 2x2 small bên phải trên desktop) */}
        <Link
          href={hero.href}
          className="
            group relative block md:grid md:grid-cols-3 md:gap-5 md:auto-rows-auto
            rounded-xl md:rounded-2xl overflow-hidden cursor-pointer
            shadow-md hover:shadow-2xl transition-shadow duration-300
          "
        >
          {/* Card hero */}
          <div className="relative md:col-span-1 md:row-span-2 rounded-xl md:rounded-2xl overflow-hidden">
            <motion.img
              src={hero.image}
              alt={hero.city}
              className="absolute inset-0 w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/30 to-transparent" />
            <div className="relative z-10 h-full min-h-[260px] md:min-h-[420px] p-5 md:p-6 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-white text-xl md:text-2xl font-bold leading-tight drop-shadow-md">
                    {hero.city}
                  </h3>
                  <p className="text-white/90 text-[13px] md:text-sm mt-1 md:mt-1.5 font-medium">
                    {hero.count}
                  </p>
                </div>
                <span className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm group-hover:bg-white/25 transition-colors shrink-0">
                  <ArrowUpRight
                    size={16}
                    className="text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </div>
              <div className="mt-auto hidden md:flex items-center gap-2 text-white/90 group-hover:text-white text-sm font-semibold">
                Khám phá
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
            </div>
          </div>

          {/* Small cards inside link — chỉ hiện trên desktop */}
          <div className="hidden md:grid md:grid-cols-2 md:gap-5 md:col-span-2">
            {smalls.map((loc) => (
              <SmallCard key={loc.city} loc={loc} />
            ))}
          </div>
        </Link>

        {/* MOBILE CAROUSEL — 4 small cards cuộn ngang */}
        <div className="md:hidden -mx-4 mt-4 overflow-x-auto snap-x snap-mandatory scroll-smooth">
          <div className="flex gap-3 px-4 pb-2">
            {smalls.map((loc) => (
              <SmallCard key={loc.city} loc={loc} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BDSTheoDiaDiem;