"use client";

import { usePathname } from "next/navigation";
import ContactSidebar from "@/modules/client/contacts/ContactSidebar";

// Bọc quanh {children} của layout gốc.
// Thay vì "fixed" (nổi đè lên nội dung), component này dành riêng một
// vùng cố định bên phải (w-80 ~ 320px) trong luồng layout (flex) — nội
// dung chính sẽ tự co lại (flex-1) để nhường chỗ, không bị đè bất kể
// trang nào có nội dung rộng cỡ nào. Sidebar dùng "sticky" để luôn theo
// tầm nhìn khi cuộn trang. Không hiển thị ở trang chủ ("/").
const GlobalContactSidebar = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const showSidebar = pathname !== "/";

  if (!showSidebar) {
    return <>{children}</>;
  }

  return (
    <div className="xl:flex xl:items-start xl:gap-6">
      {/* Nội dung chính: tự co lại, không tràn ra ngoài (min-w-0 để chặn overflow khi có bảng/ảnh rộng) */}
      <div className="flex-1 min-w-0">{children}</div>

      {/* Vùng cố định bên phải, chỉ hiện từ màn hình xl trở lên để tránh chật ở mobile/tablet */}
      <aside className="hidden xl:block w-80 shrink-0 px-4">
        <div className="sticky top-28">
          <ContactSidebar />
        </div>
      </aside>
    </div>
  );
};

export default GlobalContactSidebar;
