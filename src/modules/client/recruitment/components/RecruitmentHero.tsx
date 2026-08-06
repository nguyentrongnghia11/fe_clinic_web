"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export function RecruitmentHero() {
  const handleScrollToForm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("dang-ky");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", "#dang-ky");
    }
  };

  return (
    <section className="relative min-h-[25vh] md:min-h-[90vh] flex items-center justify-center overflow-hidden">
      <div className="container-luxury relative z-10 py-20">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-5xl"
        >
          <div className="relative aspect-[16/9] overflow-hidden rounded-lg">
            <a
              href="#dang-ky"
              onClick={handleScrollToForm}
              className="block cursor-pointer transition-transform duration-300 hover:scale-[1.01]"
              aria-label="Xem chi tiết và đăng ký ứng tuyển"
            >
              <Image
                src="/imgs/banner/moigioibatdongsansodo2.jpg"
                alt="Tuyển dụng Bất động sản Sổ đỏ"
                className="w-full h-full object-cover"
                width={1000}
                height={1000}
              />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
