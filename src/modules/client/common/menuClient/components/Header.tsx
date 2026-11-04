"use client";

import dynamic from "next/dynamic";

const MenuPC = dynamic(() => import("./MenuPC"), { ssr: false });
const MenuMobile = dynamic(() => import("./MenuMobile"), { ssr: false });
const BookingSelectionModal = dynamic(
  () => import("@/modules/client/booking/components/modals/BookingTypeModal"),
  { ssr: false }
);

const Header = () => {
  const containerClass = "fixed top-0 left-0 w-full z-[9999] transition-all duration-300 bg-white/95 shadow-md";

  return (
    <header className="header-main w-full left-0 z-50">
      <div className={`hidden xl:block ${containerClass}`}>
        <MenuPC />
      </div>
      <div className={`xl:hidden ${containerClass}`}>
        <MenuMobile />
      </div>
      <BookingSelectionModal />
    </header>
  );
};

export default Header;
