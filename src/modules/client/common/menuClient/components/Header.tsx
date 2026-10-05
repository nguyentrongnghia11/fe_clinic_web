"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const MenuPC = dynamic(() => import("./MenuPC"), { ssr: false });
const MenuMobile = dynamic(() => import("./MenuMobile"), { ssr: false });
const BookingSelectionModal = dynamic(
  () => import("@/modules/client/booking/components/modals/BookingTypeModal"),
  { ssr: false }
);
const FollowupSelectionModal = dynamic(
  () => import("@/modules/client/booking/components/modals/FollowupSelectionModal"),
  { ssr: false }
);

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  // Chỉ áp dụng chế độ trong suốt (chữ trắng, header phủ nhẹ lên banner)
  // khi đang ở đúng trang chủ "/" và chưa cuộn xuống.
  // Tất cả các trang khác: chữ đen, header nền trắng đặc.
  const isTransparent = false;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const containerClass = `fixed top-0 left-0 w-full z-[9999] transition-all duration-300 ${
    isTransparent
      ? "bg-white/5 backdrop-blur-md"
      : "bg-white/95 shadow-md"
  }`;

  return (
    <header className="header-main w-full left-0 z-50">
      <div className={`hidden xl:block ${containerClass}`}>
        <MenuPC isTransparent={isTransparent} />
      </div>
      <div className={`xl:hidden ${containerClass}`}>
        <MenuMobile isTransparent={isTransparent} />
      </div>
      <BookingSelectionModal />
      <FollowupSelectionModal />
    </header>
  );
};

export default Header;
