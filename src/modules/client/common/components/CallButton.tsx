"use client";

import { Phone } from "@phosphor-icons/react";

const PHONE_NUMBER = "0767 305 619";
const PHONE_HREF = "tel:0767305619";

const CallButton = () => {
  return (
    <div className="fixed bottom-4 left-3 sm:bottom-6 sm:left-6 z-[9980]">
      <a
        href={PHONE_HREF}
        aria-label={`Gọi điện ${PHONE_NUMBER}`}
        title={`Gọi điện ${PHONE_NUMBER}`}
        className="relative flex items-center gap-2 sm:gap-3 pr-3 sm:pr-5 rounded-full bg-red-600 shadow-md shadow-black/20 hover:shadow-lg transition-shadow duration-300"
      >
        {/* vòng hiệu ứng lan tỏa - đơn lớp, tắt khi reduced-motion */}
        <span className="relative flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 shrink-0">
          <span className="absolute inline-flex h-full w-full rounded-full bg-red-500/40 motion-safe:animate-ping motion-reduce:hidden" />
          <span className="relative inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-red-700 text-white">
            <Phone weight="fill" className="text-sm sm:text-lg" />
          </span>
        </span>

        {/* Trên mobile chỉ hiện số rút gọn để không chiếm quá nhiều bề ngang */}
        <span className="text-white font-semibold text-xs sm:text-base whitespace-nowrap">
          <span className="sm:hidden">Gọi ngay</span>
          <span className="hidden sm:inline">{PHONE_NUMBER}</span>
        </span>
      </a>
    </div>
  );
};

export default CallButton;