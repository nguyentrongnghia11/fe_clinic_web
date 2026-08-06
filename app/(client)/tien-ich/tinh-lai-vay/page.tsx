import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import TinhLaiVayTool from "@/modules/client/utilities/components/TinhLaiVayTool";

export const metadata = {
  title: "Tính lãi vay mua nhà | Bất động sản sổ đỏ",
  description: "Công cụ tính toán số tiền phải trả hàng tháng, tổng tiền lãi và gốc phải thanh toán khi vay mua nhà đất.",
};

export default function Page() {
  return (
    <ClientLayout>
      <TinhLaiVayTool />
    </ClientLayout>
  );
}
