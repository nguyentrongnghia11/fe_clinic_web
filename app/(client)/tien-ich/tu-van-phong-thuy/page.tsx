import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import PhongThuyTool from "@/modules/client/utilities/components/PhongThuyTool";

export const metadata = {
  title: "Tư vấn phong thủy | Bất động sản sổ đỏ",
  description: "Tra cứu cung mệnh, hướng nhà hợp tuổi và màu sắc hợp mệnh theo năm sinh.",
};

export default function Page() {
  return (
    <ClientLayout>
      <PhongThuyTool />
    </ClientLayout>
  );
}
