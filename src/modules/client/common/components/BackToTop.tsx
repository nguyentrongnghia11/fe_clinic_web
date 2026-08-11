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

      </div>
    </>
  );
};

export default ApplyNowButton;
