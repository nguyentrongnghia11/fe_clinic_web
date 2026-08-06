import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import ChiPhiXayNhaTool from "@/modules/client/utilities/components/ChiPhiXayNhaTool";

export const metadata = {
  title: "Chi phí xây nhà | Bất động sản sổ đỏ",
  description: "Ước tính nhanh chi phí xây nhà theo diện tích, số tầng và gói hoàn thiện.",
};

export default function Page() {
  return (
    <ClientLayout>
      <ChiPhiXayNhaTool />
    </ClientLayout>
  );
}
