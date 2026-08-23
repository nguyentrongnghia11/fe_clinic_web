import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import ClinicsPage from "@/modules/client/clinics/ClinicsPage";

export const metadata = {
  title: "Danh sách Bệnh viện & Phòng khám | VitaCare",
  description: "Tìm kiếm cơ sở y tế gần nhất đạt chất lượng cao tại mạng lưới VitaCare.",
};

export default function ClinicsRoute() {
  return (
    <ClientLayout>
      <ClinicsPage />
    </ClientLayout>
  );
}
