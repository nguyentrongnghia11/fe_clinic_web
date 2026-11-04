"use client";

import { useState, useRef, useEffect, type CSSProperties } from "react";
import Image from "next/image";
import { useClinicContact } from "../hooks/useClinicContact";

const iconImageClass = "object-contain w-7 h-7 sm:w-8 sm:h-8";

const ZALO_LINK = {
  id: "zalo",
  label: "Zalo Tư vấn",
  href: "https://miniapp.zaloplatforms.com/apps/3302449074353270454/",
  bgClass: "bg-[#0068FF] shadow-[#0068FF]/40 hover:bg-blue-600",
  pingClass: "bg-[#0068FF]",
  icon: <Image src="/imgs/icons/zalo.png" alt="" width={40} height={40} className="object-contain w-8 h-8 sm:w-10 sm:h-10" />,
};

const CLOSE_DELAY = 2500;

const SocialFloatingButtons = () => {
  const { branch, phone, phoneHref } = useClinicContact();
  const socialLinks = [
    ...(phoneHref ? [{
      id: "phone", label: "Gọi " + (branch?.name || "cơ sở") + ": " + phone, href: phoneHref,
      bgClass: "bg-emerald-600 shadow-emerald-600/40 hover:bg-emerald-700", pingClass: "bg-emerald-500",
      icon: <Image src="/imgs/icons/phone-call.png" alt="" width={36} height={36} className={iconImageClass} />,
    }] : []),
    ZALO_LINK,
  ];
  const [isOpen, setIsOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearCloseTimer();
  };

  const handleMouseLeave = () => {
    clearCloseTimer();
    if (isOpen) {
      closeTimerRef.current = setTimeout(() => setIsOpen(false), CLOSE_DELAY);
    }
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  return (
    <div
      className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center z-[9980] pointer-events-auto"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Nút Sticky Chính (Nút Kích Hoạt) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          clearCloseTimer();
          setIsOpen((prev) => !prev);
        }}
        aria-label={isOpen ? "Đóng menu tư vấn" : "Mở menu tư vấn"}
        aria-expanded={isOpen}
        title={isOpen ? "Đóng menu tư vấn" : "Mở tư vấn ngay"}
        className={`relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border border-slate-200/80 shadow-md shadow-slate-900/10 hover:scale-105 active:scale-95 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none motion-reduce:transform-none motion-reduce:animate-none z-30 ${!isOpen ? "animate-shake-wiggle" : ""
          }`}
      >
        {/* Vòng hiệu ứng lan tỏa khi ở trạng thái ngắt kết nối */}
        {!isOpen && (
          <>
            <span className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping motion-reduce:animate-none opacity-30 pointer-events-none -z-10" />
            <span className="absolute -inset-1 rounded-full bg-emerald-400/20 animate-pulse motion-reduce:animate-none pointer-events-none -z-10" />
          </>
        )}

        {/* Icon xoay 360 độ khi nhấn vào */}
        <div
          className={`relative w-8 h-8 sm:w-10 sm:h-10 transition-transform duration-500 ease-in-out motion-reduce:transition-none motion-reduce:transform-none ${isOpen ? "rotate-[360deg] scale-110" : "rotate-0 scale-100"
            }`}
        >
          {isOpen ? (
            <Image
              src="/imgs/icons/customer-service-x.png"
              alt="Đóng menu tư vấn"
              fill
              className="object-contain"
              sizes="(min-width: 640px) 40px, 32px"
              priority
            />
          ) : (
            <Image
              src="/imgs/icons/customer-service.png"
              alt="Mở tư vấn ngay"
              fill
              className="object-contain"
              sizes="(min-width: 640px) 40px, 32px"
              priority
            />
          )}
        </div>
      </button>

      {/* Danh sách các item tư vấn bung ngang sang trái (Positioned ABSOLUTELY to the left) */}
      <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 flex flex-row-reverse items-center gap-2.5 pointer-events-none z-40">
        {socialLinks.map((item, index) => {
          return (
            <a
              key={item.id}
              href={item.href}
              target={item.href.startsWith("tel:") || item.href.startsWith("sms:") ? "_self" : "_blank"}
              rel="noopener noreferrer"
              aria-label={item.label}
              tabIndex={isOpen ? 0 : -1}
              style={{
                transform: isOpen ? "translateX(0) scale(1)" : `translateX(${(index + 1) * 16}px) scale(0)`,
                opacity: isOpen ? 1 : 0,
                pointerEvents: isOpen ? "auto" : "none",
                "--support-delay": isOpen ? `${index * 60}ms` : `${(socialLinks.length - 1 - index) * 40}ms`,
              } as CSSProperties}
              className={`group relative flex items-center justify-center w-11 h-11 sm:w-13 sm:h-13 rounded-full text-white shadow-md ${item.bgClass} hover:scale-115 transition-[transform,opacity] duration-200 ease-out [transition-delay:var(--support-delay)] motion-reduce:transition-none motion-reduce:duration-0 motion-reduce:delay-0 z-20`}
            >
              {isOpen && (
                <span className={`absolute inset-0 rounded-full ${item.pingClass} animate-ping motion-reduce:animate-none opacity-30 pointer-events-none -z-10`} />
              )}
              {item.icon}

              {/* Tooltip hiển thị phía TRÊN nút khi hover */}
              <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap bg-slate-900/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-lg backdrop-blur-sm z-50">
                {item.label}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default SocialFloatingButtons;
