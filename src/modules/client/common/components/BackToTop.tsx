"use client";

import { usePathname } from "next/navigation";
import ScrollToTop from "./ScrollToTop";
import SocialFloatingButtons from "./SocialFloatingButtons";
import ChatbotWidget from "./chatbot/ChatbotWidget";

const ApplyNowButton = () => {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) return null;

  return (
    <div className="fixed bottom-4 right-6 sm:bottom-6 sm:right-9 z-[9980] flex flex-col items-center gap-3.5 pointer-events-none">
      {/* 1. Trợ lý ảo Chatbot thông minh */}
      <div className="pointer-events-auto flex items-center justify-center mb-4">
        <ChatbotWidget />
      </div>

      {/* 2. Sticky Tư Vấn (bên dưới chatbot, bung ngang sang trái, xoay 360° & rung) */}
      <div className="pointer-events-auto flex items-center justify-center">
        <SocialFloatingButtons />
      </div>

      {/* 3. Nút Cuộn lên đầu trang */}
      <div className="pointer-events-auto flex items-center justify-center">
        <ScrollToTop />
      </div>
    </div>
  );
};

export default ApplyNowButton;
