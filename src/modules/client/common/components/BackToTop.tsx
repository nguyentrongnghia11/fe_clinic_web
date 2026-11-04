"use client";

import { usePathname } from "next/navigation";
import ScrollToTop from "./ScrollToTop";
import SocialFloatingButtons from "./SocialFloatingButtons";
import MedicalChatbotWidget from "@/modules/client/ai-assistant/components/MedicalChatbotWidget";
import { isBookingTask } from "./BookingAssistance";

const BackToTop = () => {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) return null;
  if (isBookingTask(pathname)) return <MedicalChatbotWidget hideLauncher />;

  return (
    <div className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 md:right-8 z-40 flex flex-col items-center gap-2.5 sm:gap-3.5 pointer-events-none">
      {/* 1. Trợ lý Y tế AI VitaCare */}
      <div className="pointer-events-auto flex items-center justify-center">
        <MedicalChatbotWidget />
      </div>

      {/* 2. Sticky Tư Vấn */}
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

export default BackToTop;
