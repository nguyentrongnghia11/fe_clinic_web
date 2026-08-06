import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import PostListClientPage from "@/modules/client/pages/PostListClientPage";

export const metadata = {
  title: "Tin tức & Sự kiện | Bất động sản sổ đỏ",
  description: "Cập nhật nhanh chóng tin tức, kiến thức, mẹo hay và công nghệ về thị trường bất động sản sổ đỏ.",
};

export default function TinTucApp() {
  return (
    <ClientLayout>
      <PostListClientPage />
    </ClientLayout>
  );
}
