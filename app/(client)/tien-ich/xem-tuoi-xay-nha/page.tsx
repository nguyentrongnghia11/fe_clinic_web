import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import XemTuoiXayNhaTool from "@/modules/client/utilities/components/XemTuoiXayNhaTool";

export const metadata = {
  title: "Xem tuổi xây nhà | Bất động sản sổ đỏ",
  description: "Kiểm tra Kim Lâu, Hoang Ốc, Tam Tai theo năm sinh và năm xây, gợi ý năm đẹp khởi công.",
};

export default function Page() {
  return (
    <ClientLayout>
      <XemTuoiXayNhaTool />
    </ClientLayout>
  );
}
