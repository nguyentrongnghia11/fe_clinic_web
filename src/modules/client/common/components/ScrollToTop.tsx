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
      className={`flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-amber-500 text-slate-900 border-2 border-amber-400/60 shadow-lg shadow-amber-500/20 hover:bg-amber-400 hover:shadow-xl hover:shadow-amber-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 ${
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
