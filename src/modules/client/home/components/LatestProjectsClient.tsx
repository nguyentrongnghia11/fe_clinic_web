"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAllPosts } from "@/modules/client/post/hooks/usePost";
import { getThumbnailPath } from "@/utils/getThumbnailPath";
import { ArrowRight, ArrowLeft, CalendarBlank } from "@phosphor-icons/react";
import { LATEST_PROJECTS_MOCK } from "./mockData";
import type { Post } from "@/modules/client/post/models/post.model";

const LatestProjectsClient = () => {
  const { data: posts = [], isLoading } = useAllPosts(1, 12);

  const useFallback = !isLoading && posts.length === 0;
  const dataToRender = useFallback ? LATEST_PROJECTS_MOCK : posts;

  return (
    <section className="w-full py-20 lg:py-28 bg-cream-gradient">
      <div className="container-luxury">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold uppercase">
            <span className="block leading-tight">
              Tin tức cập nhật mới nhất
            </span>
            <span className="block mt-2 text-gold-600 leading-tight">
              bất động sản sổ đỏ
            </span>
          </h2>

          <p className="section-subheading max-w-xl">
            Khám phá các tin tức mới nhất về bất động sản sổ đỏ
          </p>
        </div>

        {/* Carousel */}
        {isLoading ? (
          <CarouselSkeleton />
        ) : (
          <Carousel items={dataToRender.slice(0, 8)} />
        )}

        {/* Footer link */}
        <div className="flex justify-center mt-6">
          <Link
            href="/posts"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold rounded-lg hover:shadow-luxury hover:scale-105 transition-all duration-300"
          >
            Xem tất cả tin tức

          </Link>
        </div>
      </div>
    </section>
  );
};

/* ===========================
 *  CAROUSEL
 * =========================== */

type CarouselProps = { items: Post[] };

const Carousel: React.FC<CarouselProps> = ({ items }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [perView, setPerView] = useState(1);

  // Responsive items-per-view
  useEffect(() => {
    const updatePerView = () => {
      if (typeof window === "undefined") return;
      const w = window.innerWidth;
      if (w >= 1024) setPerView(3);
      else if (w >= 640) setPerView(2);
      else setPerView(1);
    };
    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, []);

  const totalPages = Math.max(1, Math.ceil(items.length / perView));
  const canPrev = activeIdx > 0;
  const canNext = activeIdx < totalPages - 1;

  const scrollToIdx = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(idx, totalPages - 1));
      const card = track.querySelector<HTMLDivElement>("[data-card]");
      if (!card) return;
      const cardWidth = card.offsetWidth;
      const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 24;
      // Scroll theo item (không theo page) để mượt hơn
      const itemIdx = clamped * perView;
      const targetCard =
        track.querySelectorAll<HTMLDivElement>("[data-card]")[itemIdx];
      if (targetCard) {
        track.scrollTo({ left: targetCard.offsetLeft - track.offsetLeft, behavior: "smooth" });
      } else {
        track.scrollTo({ left: (cardWidth + gap) * itemIdx, behavior: "smooth" });
      }
      setActiveIdx(clamped);
    },
    [perView, totalPages]
  );

  const handlePrev = () => canPrev && scrollToIdx(activeIdx - 1);
  const handleNext = () => canNext && scrollToIdx(activeIdx + 1);

  // Track scroll chủ động (kéo bằng tay thì cập nhật activeIdx)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const card = track.querySelector<HTMLDivElement>("[data-card]");
        if (!card) {
          ticking = false;
          return;
        }
        const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 24;
        const cardFull = card.offsetWidth + gap;
        const idx = Math.round(track.scrollLeft / cardFull / perView);
        setActiveIdx(Math.min(idx, totalPages - 1));
        ticking = false;
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [perView, totalPages]);

  return (
    <div className="relative ">
      {/* Track */}
      <div
        ref={trackRef}
        className="
          flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth
          -mx-4 px-4 pb-4
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
        "
      >
        {items.map((post, idx) => (
          <motion.div
            key={post._id}
            data-card
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: Math.min(idx * 0.05, 0.3) }}
            className="
              shrink-0 snap-start
              w-[85vw] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]
            "
          >
            <ProjectCard post={post} />
          </motion.div>
        ))}
      </div>

      {/* Arrows — chỉ desktop */}
      <CarouselArrow
        dir="prev"
        disabled={!canPrev}
        onClick={handlePrev}
        className="hidden md:flex -left-5"
      />
      <CarouselArrow
        dir="next"
        disabled={!canNext}
        onClick={handleNext}
        className="hidden md:flex -right-5"
      />

      {/* Dots */}
      {/* {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Trang ${i + 1}`}
              onClick={() => scrollToIdx(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === activeIdx
                  ? "w-8 bg-gradient-to-r from-gold-500 to-gold-600"
                  : "w-2 bg-neutral-300 hover:bg-neutral-400"
              }`}
            />
          ))}
        </div>
      )} */}
    </div>
  );
};

/* ===========================
 *  ARROW BUTTON
 * =========================== */
const CarouselArrow: React.FC<{
  dir: "prev" | "next";
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}> = ({ dir, disabled, onClick, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={dir === "prev" ? "Trước" : "Sau"}
    className={`
      absolute top-1/2 -translate-y-1/2 z-10
      w-12 h-12 rounded-full bg-white shadow-luxury border border-neutral-100
      items-center justify-center
      text-charcoal-800 hover:text-gold-600 hover:scale-110
      transition-all duration-300
      disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100
      ${className}
    `}
  >
    {dir === "prev" ? <ArrowLeft size={20} weight="bold" /> : <ArrowRight size={20} weight="bold" />}
  </button>
);

/* ===========================
 *  CARD
 * =========================== */
const ProjectCard: React.FC<{ post: Post }> = ({ post }) => (
  <Link
    href={`/${post.slug}`}
    className="group block bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-luxury hover:-translate-y-1 transition-all duration-500 border border-neutral-100 h-full"
  >
    <div className="relative overflow-hidden aspect-[16/9]">
      <img
        src={getThumbnailPath(post.thumbnail)}
        alt={post.name}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
    </div>
    <div className="p-5 md:p-6">
      <h3 className="font-bold text-charcoal-800 text-base md:text-lg mb-3 group-hover:text-gold-600 transition-colors line-clamp-2 leading-snug">
        {post.name}
      </h3>
      <div className="flex items-center gap-1.5 text-xs text-neutral-400">
        <CalendarBlank size={12} />
        {new Date(post.publishedDate).toLocaleDateString("vi-VN")}
      </div>
    </div>
  </Link>
);

/* ===========================
 *  SKELETON
 * =========================== */
const CarouselSkeleton = () => (
  <div className="flex gap-6 -mx-4 px-4 pb-4 overflow-hidden">
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className="
          shrink-0 w-[85vw] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]
          animate-pulse bg-white rounded-2xl overflow-hidden border border-neutral-100
        "
      >
        <div className="bg-neutral-200 aspect-[16/10]" />
        <div className="p-6 space-y-3">
          <div className="bg-neutral-200 h-4 rounded w-4/5" />
          <div className="bg-neutral-200 h-3 rounded w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

export default LatestProjectsClient;