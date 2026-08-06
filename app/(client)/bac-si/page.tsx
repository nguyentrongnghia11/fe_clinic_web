import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import DoctorsPage from "@/modules/client/doctors/DoctorsPage";
import { Suspense } from "react";

export const metadata = {
  title: "Đội ngũ Bác sĩ Chuyên khoa | MediLink Global",
  description: "Tìm kiếm và đặt lịch khám với các bác sĩ chuyên khoa giỏi nhất tại MediLink Global.",
};

export default function DoctorsRoute() {
  return (
    <ClientLayout>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải...</div>}>
        <DoctorsPage />
      </Suspense>
    </ClientLayout>
  );
}
