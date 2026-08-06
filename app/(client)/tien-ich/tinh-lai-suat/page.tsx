import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import TinhLaiSuatTool from "@/modules/client/utilities/components/TinhLaiSuatTool";

export const metadata = {
  title: "Tính lãi suất vay | Bất động sản sổ đỏ",
  description: "Tính tiền trả góp hàng tháng theo dư nợ giảm dần hoặc niên kim, kèm lịch trả nợ.",
};

export default function Page() {
  return (
    <ClientLayout>
      <TinhLaiSuatTool />
    </ClientLayout>
  );
}
