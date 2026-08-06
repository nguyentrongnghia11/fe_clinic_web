"use client";
import { useEffect, useRef } from "react";

export function useCountUp(target: number) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        let n = 0;
        const step = Math.ceil(target / 60);
        const timer = setInterval(() => {
          n += step;
          if (n >= target) {
            el.textContent = target.toString();
            clearInterval(timer);
          } else {
            el.textContent = n.toString();
          }
        }, 16);
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return ref;
}
