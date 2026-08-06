"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUp } from "@phosphor-icons/react";

const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest: number) => {
    setVisible(latest > 400);
  });

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Về đầu trang"
      title="Về đầu trang"
      className={`flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-cream-500 text-charcoal-900 border-2 border-gold-500/40 shadow-lg shadow-gold-500/20 hover:bg-cream-400 hover:shadow-xl hover:shadow-gold-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 ${
        visible
          ? "opacity-100 pointer-events-auto scale-100"
          : "opacity-0 pointer-events-none scale-75"
      }`}
    >
      <ArrowUp weight="bold" size={16} className="sm:hidden" />
      <ArrowUp weight="bold" size={18} className="hidden sm:block" />
    </button>
  );
};

export default ScrollToTop;
