import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import ServicesClient from "@/modules/client/services/ServicesClient";

export const metadata = {
  title: "Dịch Vụ Y Tế Chuyên Sâu - VitaCare",
  description: "Khám phá danh mục các dịch vụ khám bệnh chuyên khoa, đặt xét nghiệm, gọi video với bác sĩ và chăm sóc sức khỏe toàn diện tại VitaCare.",
};

export default function ServicesPage() {
  return (
    <ClientLayout>
      <ServicesClient />
    </ClientLayout>
  );
}
