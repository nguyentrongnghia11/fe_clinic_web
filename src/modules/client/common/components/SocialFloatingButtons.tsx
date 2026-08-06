"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

const iconImageClass = "object-contain w-7 h-7 sm:w-9 sm:h-9";

const SOCIAL_LINKS = [
  {
    id: "phone",
    label: "Gọi ngay: 0767 305 619",
    href: "tel:0767305619",
    bgClass: "bg-emerald-600 shadow-emerald-600/30 hover:bg-emerald-700",
    pingClass: "bg-emerald-500",
    icon: (
      <Image
        src="/imgs/icons/phone-call.png"
        alt="Gọi ngay"
        width={36}
        height={36}
        className={iconImageClass}
      />
    ),
    angle: 0,
  },
  {
    id: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/your-fanpage",
    bgClass: "bg-gradient-to-br from-sky-400 to-blue-600 shadow-blue-500/30",
    pingClass: "bg-blue-500",
    icon: (
      <Image
        src="/imgs/icons/social.png"
        alt="Facebook"
        width={36}
        height={36}
        className={iconImageClass}
      />
    ),
    angle: -30,
  },
  {
    id: "zalo",
    label: "Zalo Chat",
    href: "https://miniapp.zaloplatforms.com/apps/3302449074353270454/",
    bgClass: "bg-[#0068FF] shadow-[#0068FF]/30",
    pingClass: "bg-[#0068FF]",
    icon: (
      <Image
        src="/imgs/icons/zalo.png"
        alt="Zalo"
        width={48}
        height={48}
        className="object-contain w-9 h-9 sm:w-12 sm:h-12"
      />
    ),
    angle: -60,
  },
  {
    id: "tiktok",
    label: "TikTok",
    href: "https://www.tiktok.com/@your-account",
    bgClass: "bg-neutral-900 shadow-black/40 hover:bg-black",
    pingClass: "bg-neutral-700",
    icon: (
      <Image
        src="/imgs/icons/tik-tok.png"
        alt="TikTok"
        width={36}
        height={36}
        className={iconImageClass}
      />
    ),
    angle: -90,
  },
];

const CLOSE_DELAY = 1500;

const SocialFloatingButtons = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [radius, setRadius] = useState(85);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setRadius(mq.matches ? 135 : 85);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const clearAutoOpenTimer = () => {
    if (autoOpenTimerRef.current) {
      clearTimeout(autoOpenTimerRef.current);
      autoOpenTimerRef.current = null;
    }
  };

  // Tự mở menu xã hội sau một khoảng thời gian ngẫu nhiên (8-18s) rồi tự đóng,
  // lặp lại nếu user không tương tác. Hủy ngay khi user có thao tác (hover/click).
  useEffect(() => {
    const scheduleAutoOpen = () => {
      clearAutoOpenTimer();
      const delay = 8000 + Math.random() * 10000; // 8-18s
      autoOpenTimerRef.current = setTimeout(() => {
        setIsOpen(true);
        // Hiện 4s rồi tự đóng nếu user không hover
        closeTimerRef.current = setTimeout(() => {
          setIsOpen((current) => {
            if (current) {
              scheduleAutoOpen();
              return false;
            }
            return current;
          });
        }, 4000);
      }, delay);
    };

    const initialDelay = setTimeout(scheduleAutoOpen, 6000);
    return () => {
      clearTimeout(initialDelay);
      clearAutoOpenTimer();
      clearCloseTimer();
    };
  }, []);

  const handleMouseEnter = () => {
    clearCloseTimer();
    clearAutoOpenTimer();
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setIsOpen(false), CLOSE_DELAY);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  return (
    <div
      className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center z-[9980]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {SOCIAL_LINKS.map((item, index) => {
        const rad = (item.angle * Math.PI) / 180;
        const x = Math.round(radius * Math.cos(rad));
        const y = Math.round(radius * Math.sin(rad));

        return (
          <a
            key={item.id}
            href={item.href}
            target={item.href.startsWith("sms:") || item.href.startsWith("tel:") ? "_self" : "_blank"}
            rel="noopener noreferrer"
            aria-label={item.label}
            style={{
              transform: isOpen
                ? `translate(${x}px, ${y}px) scale(1)`
                : "translate(0px, 0px) scale(0)",
              // Khi mở: hiện từ dưới lên (Phone index 0 trước, SMS index 3 sau)
              // Khi ẩn: ẩn từ trên xuống (SMS index 3 ẩn trước, Phone index 0 ẩn sau)
              transitionDelay: isOpen
                ? `${index * 70}ms`
                : `${(SOCIAL_LINKS.length - 1 - index) * 70}ms`,
            }}
            className={`group absolute flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full text-white shadow-lg ${item.bgClass} hover:scale-125 transition-all duration-300 ease-out z-20`}
          >
            {isOpen && (
              <span
                className={`absolute inset-0 rounded-full ${item.pingClass} animate-ping opacity-40 pointer-events-none -z-10`}
              />
            )}
            {item.icon}
            {/* Tooltip hiển thị bên phải (left-18) vì menu nằm bên trái màn hình */}
            <span className="hidden sm:inline-block absolute left-18 opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap bg-gray-900/90 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-md">
              {item.label}
            </span>
          </a>
        );
      })}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          clearCloseTimer();
          clearAutoOpenTimer();
          setIsOpen((prev) => !prev);
        }}
        aria-label={isOpen ? "Đóng menu liên hệ" : "Mở menu liên hệ"}
        className="relative flex items-center justify-center w-14 h-14 sm:w-17 sm:h-17 rounded-full hover:scale-105 active:scale-95 transition-all duration-300 z-30 focus:outline-none overflow-hidden"
      >
        {!isOpen && (
              <span className="absolute inset-0 rounded-full animate-ping opacity-40 pointer-events-none -z-10" />
            )}
        <span className="absolute -inset-1 rounded-full -z-10" />
        <div
          className={`relative w-9 h-9 sm:w-11 sm:h-11 transition-transform duration-300 ease-out ${isOpen ? "rotate-90 scale-110" : "rotate-0 scale-100"
            }`}
        >
          {isOpen ? (
            <Image
              src="/imgs/icons/customer-service-x.png"
              alt="Đóng menu liên hệ"
              fill
              className="object-contain"
              sizes="(min-width: 640px) 44px, 36px"
              priority
            />
          ) : (
            <Image
              src="/imgs/icons/customer-service.png"
              alt="Mở menu liên hệ"
              fill
              className="object-contain"
              sizes="(min-width: 640px) 44px, 36px"
              priority
            />
          )}
        </div>
      </button>
    </div>
  );
};

export default SocialFloatingButtons;
