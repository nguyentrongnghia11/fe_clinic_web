import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import UtilitiesIndex from "@/modules/client/utilities/components/UtilitiesIndex";

export const metadata = {
  title: "Hỗ trợ tiện ích | Bất động sản sổ đỏ",
  description: "Bộ công cụ miễn phí: xem tuổi xây nhà, chi phí xây nhà, tính lãi suất vay, tư vấn phong thủy.",
};

export default function Page() {
  return (
    <ClientLayout>
      <UtilitiesIndex />
    </ClientLayout>
  );
}
