import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import TinhThueBdsTool from "@/modules/client/utilities/components/TinhThueBdsTool";

export const metadata = {
  title: "Tính thuế bất động sản | Bất động sản sổ đỏ",
  description: "Ước tính thuế thu nhập cá nhân và lệ phí trước bạ khi chuyển nhượng bất động sản.",
};

export default function Page() {
  return (
    <ClientLayout>
      <TinhThueBdsTool />
    </ClientLayout>
  );
}
