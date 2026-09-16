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
      className={`flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-50 text-emerald-700 border-2 border-emerald-200/90 shadow-lg shadow-emerald-600/10 hover:bg-emerald-100 hover:border-emerald-300 hover:text-emerald-800 hover:shadow-xl hover:shadow-emerald-600/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 ${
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
