import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import ConsignmentClientPage from "@/modules/client/pages/ConsignmentClientPage";

export const metadata = {
  title: "Ký gửi nhà đất | Bất động sản sổ đỏ",
  description:
    "Đăng ký ký gửi nhà đất: mua bán, chuyển nhượng, cho thuê bất động sản. Tư vấn nhanh, tận tâm.",
};

export default function ConsignmentApp() {
  return (
    <ClientLayout>
      <ConsignmentClientPage />
    </ClientLayout>
  );
}
