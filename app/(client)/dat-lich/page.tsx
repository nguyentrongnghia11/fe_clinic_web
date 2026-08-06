import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import BookingPage from "@/modules/client/booking/BookingPage";
import { Suspense } from "react";

export const metadata = {
  title: "Đặt Lịch Hẹn Khám Trực Tuyến | MediLink Global",
  description: "Đặt phiếu hẹn khám bệnh trực tuyến với bác sĩ chuyên khoa nhanh chóng 24/7.",
};

export default function BookingRoute() {
  return (
    <ClientLayout>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải...</div>}>
        <BookingPage />
      </Suspense>
    </ClientLayout>
  );
}
