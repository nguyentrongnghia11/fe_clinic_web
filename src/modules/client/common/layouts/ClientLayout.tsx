import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

const ClientLayout = ({ children }: LayoutProps) => {
  return (
    <div>
      {/* 🏠 Header - fixed position, phủ đè lên Hero ở đầu trang */}
      <Navbar />

      {/* 📌 Nội dung chính - không margin-top để Hero phủ kín header (header fixed đè lên) */}
      <main className="pb-4">{children}</main>

      {/* 📌 Footer - full màn hình, không bị ảnh hưởng bởi sidebar */}
      <Footer />
    </div>
  );
};

export default ClientLayout;
