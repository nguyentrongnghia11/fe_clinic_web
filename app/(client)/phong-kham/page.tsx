import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import ClinicsPage from "@/modules/client/clinics/ClinicsPage";

export const metadata = {
  title: "Danh sách Bệnh viện & Phòng khám | MediLink Global",
  description: "Tìm kiếm cơ sở y tế gần nhất đạt chất lượng cao tại mạng lưới MediLink Global.",
};

export default function ClinicsRoute() {
  return (
    <ClientLayout>
      <ClinicsPage />
    </ClientLayout>
  );
}
