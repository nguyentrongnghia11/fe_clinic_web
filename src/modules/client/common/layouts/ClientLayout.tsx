import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BookingAssistance from "../components/BookingAssistance";

import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

const ClientLayout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col justify-between overflow-x-hidden w-full">
      {/* 🏠 Header - fixed position, phủ đè lên Hero ở đầu trang */}
      <Navbar />

      {/* Bù đúng chiều cao navbar fixed: mobile 64px, desktop 72px. */}
      <main className="flex-1 w-full pt-16 pb-4 md:pt-18"><BookingAssistance />{children}</main>

      {/* 📌 Footer - full màn hình, không bị ảnh hưởng bởi sidebar */}
      <Footer />
    </div>
  );
};

export default ClientLayout;
