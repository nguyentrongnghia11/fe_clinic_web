"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import ApplyNowModal from "./ApplyNowModal";
import ScrollToTop from "./ScrollToTop";
import SocialFloatingButtons from "./SocialFloatingButtons";
import ChatbotWidget from "./chatbot/ChatbotWidget";
import { UserPlus } from "@phosphor-icons/react";

const ApplyNowButton = () => {
  const [openApply, setOpenApply] = useState(false);
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) return null;

  return (
    <>
      {/* Cụm công cụ bên trái - Nâng cao lên ngang hàng với chatbot bên phải */}
      <div className="fixed bottom-[72px] left-3 sm:bottom-[82px] sm:left-6 z-[9980] pointer-events-auto">
        <SocialFloatingButtons />
      </div>

      {/* Cụm công cụ bên phải - xếp dọc để tránh lệch khoảng trống khi ẩn/hiện nút Cuộn Lên */}
      <div className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-[9980] flex flex-col items-end gap-3 pointer-events-none">
        {/* Trợ lý ảo Chatbot thông minh - chuyển lên trên cùng */}
        <div className="pointer-events-auto">
          <ChatbotWidget />
        </div>

        <div className="pointer-events-auto mr-7">
          <ScrollToTop />
        </div>

        <div className="relative pointer-events-auto">
          <button
            type="button"
            onClick={() => setOpenApply((prev) => !prev)}
            aria-label="Ứng tuyển ngay"
            title="Ứng tuyển ngay"
            className="relative flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 h-10 sm:h-12 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-white shadow-lg shadow-gold-500/25 hover:shadow-xl hover:shadow-gold-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 border border-gold-400/20 z-10"
          >
            <UserPlus weight="bold" size={16} className="text-white shrink-0" />
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap">
              Ứng tuyển<span className="hidden sm:inline"> ngay</span>
            </span>
          </button>
        </div>
      </div>

      <ApplyNowModal open={openApply} onClose={() => setOpenApply(false)} />
    </>
  );
};

export default ApplyNowButton;
