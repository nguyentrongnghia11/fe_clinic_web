"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle } from "@phosphor-icons/react";

type Highlight = {
  label: string;
  value: string;
};

// Rút gọn value trên mobile — lấy tối đa 3 từ đầu + "…"
const shortValue = (v: string) => {
  const words = v.split(/\s+/);
  if (words.length <= 3) return v;
  return words.slice(0, 3).join(" ") + "…";
};

type Category = {
  index: string;
  label: string;
  subtitle: string;
  description: string;
  image: string;
  imagePosition: "left" | "right";
  highlights: Highlight[];
  giaTu: string;
  count: number;
  href: string;
};

const categories: Category[] = [
  {
    index: "01",
    label: "Nhà phố",
    subtitle: "Townhouse / Shophouse",
    description:
      "Dòng sản phẩm nhà phố thương mại và biệt thự phố sở hữu thiết kế hiện đại, tọa lạc tại các vị trí đắc địa thuộc khu vực trung tâm. Tối ưu hóa công năng vừa ở vừa kinh doanh, không gian sống xanh mát cùng hạ tầng giao thông kết nối hoàn hảo.",
    image: "/imgs/category/nha-pho.jpg",
    imagePosition: "left",
    highlights: [
      {
        label: "Pháp lý",
        value: "Sổ hồng riêng, sở hữu lâu dài",
      },
      {
        label: "Diện tích",
        value: "80m² - 150m²",
      },
      {
        label: "Vị trí",
        value: "Mặt tiền đường lớn, trung tâm đô thị",
      },
      {
        label: "Tiện ích",
        value: "Công viên nội khu, an ninh 24/7, khu shophouse sầm uất",
      },
      {
        label: "Phù hợp",
        value: "Gia đình an cư lâu dài, kết hợp kinh doanh hoặc cho thuê mặt bằng",
      },
    ],
    giaTu: "Giá từ: 3.5 Tỷ",
    count: 45,
    href: "/property?type=Nhà+phố",
  },
  {
    index: "02",
    label: "Đất nền",
    subtitle: "Land Plot",
    description:
      "Đất nền dự án và đất thổ cư nằm trong khu quy hoạch đồng bộ, hạ tầng hoàn thiện với đường nội bộ rộng rãi và điện nước âm. Sở hữu tiềm năng tăng giá vượt trội theo thời gian, là lựa chọn đầu tư an toàn và bền vững cho nhà đầu tư.",
    image: "/imgs/category/dat-nen.jpg",
    imagePosition: "right",
    highlights: [
      {
        label: "Pháp lý",
        value: "Sổ đỏ từng nền, sang tên ngay",
      },
      {
        label: "Diện tích",
        value: "100m² - 300m²",
      },
      {
        label: "Hạ tầng",
        value: "Đường nhựa 12m - 20m, vỉa hè cây xanh, điện nước âm",
      },
      {
        label: "Tiềm năng",
        value: "Đón đầu quy hoạch hạ tầng, biên độ lợi nhuận cao",
      },
      {
        label: "Phù hợp",
        value: "Nhà đầu tư tích tài sản, xây biệt thự vườn hoặc nhà xưởng",
      },
    ],
    giaTu: "Giá từ: 1.2 Tỷ",
    count: 82,
    href: "/property?type=Đất+nền",
  },
];

const CategoryClient = () => {
  return (
    <section className="w-full py-20 lg:py-28 bg-cream-gradient overflow-hidden">
      <div className="container-luxury">
        {/* Header */}
        <motion.div
          className="flex flex-col items-center text-center mb-14 lg:mb-20"
          initial={{ opacity: 0, y: -16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-charcoal-800 uppercase tracking-wide mb-4 leading-tight">
            Hai dòng sản phẩm chủ lực
            <br className="hidden sm:block" />
            <span className="text-gold-600 block sm:inline">
              pháp lý minh bạch
            </span>
          </h2>
     
          <p className="section-subheading max-w-xl">
            Khám phá các sản phẩm bất động sản sổ đỏ chất lượng cao
          </p>
        </motion.div>

        {/* Rows */}
        <div className="flex flex-col gap-16 md:gap-24 lg:gap-32">
          {categories.map((cat, i) => {
            const isImageLeft = cat.imagePosition === "left";
            return (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, delay: i * 0.15 }}
                className="relative"
              >
                <div className="grid grid-cols-2 md:grid-cols-12 md:items-center gap-3 md:gap-6 lg:gap-10 max-w-5xl mx-auto">
                  {/* Decorative big number — desktop only */}
                  <span
                    aria-hidden
                    className={`hidden md:block pointer-events-none absolute -top-12 lg:-top-16 text-[7rem] lg:text-[10rem] font-black leading-none text-gold-100 select-none z-0 ${
                      isImageLeft ? "right-0 lg:right-4" : "left-0 lg:left-4"
                    }`}
                  >
                    {cat.index}
                  </span>

                  {/* IMAGE */}
                  <div
                    className={`relative col-span-1 md:col-span-5 ${
                      isImageLeft ? "order-1 md:order-1" : "order-2 md:order-2"
                    } z-10`}
                  >
                    <div className="relative aspect-[6/9] md:aspect-[6/9] overflow-hidden rounded-2xl bg-neutral-100 shadow-luxury group-hover:shadow-2xl transition-shadow duration-500">
                      <img
                        src={cat.image}
                        alt={cat.label}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                      {/* Gold corner accent */}
                      <span
                        className={`absolute top-0 w-12 md:w-20 h-12 md:h-20 bg-gold-500 ${
                          isImageLeft
                            ? "left-0 rounded-br-full"
                            : "right-0 rounded-bl-full"
                        }`}
                      />
                      <span
                        className={`absolute top-3 md:top-6 text-white font-bold text-xs md:text-sm z-10 ${
                          isImageLeft ? "left-3 md:left-6" : "right-3 md:right-6"
                        }`}
                      >
                        {cat.index}
                      </span>
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div
                    className={`relative col-span-1 md:col-span-7 ${
                      isImageLeft ? "order-2 md:order-2" : "order-1 md:order-1"
                    } z-20`}
                  >
                    <div className="rounded-2xl p-3 md:p-8 lg:p-10 md:shadow-none border border-neutral-100 h-full flex flex-col">
                      <h3 className="text-sm md:text-3xl lg:text-4xl font-bold text-charcoal-800 mb-1 md:mb-2 group-hover:text-gold-600 transition-colors uppercase tracking-wide leading-tight">
                        {cat.label}
                      </h3>
                      <p className="text-[9px] md:text-sm font-semibold text-gold-600 uppercase tracking-widest mb-2 md:mb-4">
                        {cat.subtitle}
                      </p>
                      <p className="text-[11px] md:text-base text-neutral-600 mb-3 md:mb-5 leading-relaxed line-clamp-3 md:line-clamp-none">
                        {cat.description}
                      </p>

                      {/* Highlights */}
                      <div className="space-y-0.5 md:space-y-2.5 mb-3 md:mb-6">
                        {cat.highlights.map((h) => (
                          <div
                            key={h.label}
                            className="flex items-start gap-1 md:gap-2.5 text-[10px] md:text-[0.95rem] leading-snug"
                          >
                            <CheckCircle
                              size={11}
                              weight="fill"
                              className="text-gold-500 shrink-0 mt-0.5 md:w-[18px] md:h-[18px]"
                            />
                            <div className="min-w-0">
                              <span className="md:hidden font-semibold text-charcoal-800">
                                {h.label}:{" "}
                                <span className="font-normal text-neutral-600">
                                  {shortValue(h.value)}
                                </span>
                              </span>
                              <span className="hidden md:inline font-semibold text-charcoal-800">
                                {h.label}:
                              </span>{" "}
                              <span className="hidden md:inline text-neutral-600">
                                {h.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Price + CTA */}
                      <Link
                        href={cat.href}
                        className="flex items-center justify-between gap-2 md:gap-4 pt-2 md:pt-4 mt-auto border-t border-neutral-100 group/btn"
                      >
                        <div>
                          <p className="text-[9px] md:text-xs text-neutral-500 uppercase tracking-wider mb-0.5 md:mb-1">
                            {cat.label}
                          </p>
                          <p className="text-xs md:text-xl lg:text-2xl font-bold text-gold-600">
                            {cat.giaTu.replace("Giá từ: ", "")}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 md:gap-2 px-2.5 md:px-5 py-1.5 md:py-2.5 rounded-lg bg-gold-500 text-[10px] md:text-sm font-semibold text-white group-hover/btn:bg-gold-600 transition-colors shrink-0">
                          Xem {cat.count}
                          <ArrowUpRight
                            size={12}
                            className="md:w-4 md:h-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                          />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryClient;