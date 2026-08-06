import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import KetNoiTool from "@/modules/client/utilities/components/KetNoiTool";

export const metadata = {
  title: "Kết nối la bàn phong thủy | Bất động sản sổ đỏ",
  description: "Đo đạc hướng nhà trực tiếp qua cảm biến la bàn thiết bị và tra cứu Bát Trạch & 24 Sơn hướng.",
};

export default function Page() {
  return (
    <ClientLayout>
      <KetNoiTool />
    </ClientLayout>
  );
}
