import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import MuaNhaTool from "@/modules/client/utilities/components/MuaNhaTool";

export const metadata = {
  title: "Tính toán mua nhà phù hợp | Bất động sản sổ đỏ",
  description: "Công cụ tính toán giá trị căn nhà tối đa bạn có thể mua dựa trên số vốn tự có, thu nhập hàng tháng và lãi suất vay dự kiến.",
};

export default function Page() {
  return (
    <ClientLayout>
      <MuaNhaTool />
    </ClientLayout>
  );
}
