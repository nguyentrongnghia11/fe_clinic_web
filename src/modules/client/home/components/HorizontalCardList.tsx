"use client";

import { useRef, type ReactNode } from "react";

interface HorizontalCardListProps {
  label: string;
  children: ReactNode;
}

export default function HorizontalCardList({ label, children }: HorizontalCardListProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: number) => {
    const container = containerRef.current;
    const card = container?.firstElementChild;
    if (!container || !card) return;
    const gap = parseFloat(getComputedStyle(container).columnGap) || 0;
    container.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <div className="min-w-0">
      <div ref={containerRef} role="region" aria-label={label} tabIndex={0}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            scroll(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        className="grid min-w-0 auto-cols-[calc((100%-12px)/2)] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory pb-4 sm:gap-5 sm:auto-cols-[calc((100%-20px)/2)] lg:auto-cols-[calc((100%-60px)/4)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&>*]:min-w-0 [&>*]:snap-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
        {children}
      </div>
    </div>
  );
}
