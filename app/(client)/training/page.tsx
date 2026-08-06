import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import TrainingClient from "@/modules/client/training/TrainingClient";

export const metadata = {
  title: "Đào tạo môi giới | Môi giới Bất động sản Sổ đỏ",
  description:
    "Chương trình đào tạo môi giới bất động sản bài bản: tư duy nghề, định giá, tìm khách, pháp lý giao dịch. Kèm video và bài viết chuyên sâu.",
};

export default function TrainingPage() {
  return (
    <ClientLayout>
      <TrainingClient />
    </ClientLayout>
  );
}
