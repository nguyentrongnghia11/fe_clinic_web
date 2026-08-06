import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import CategorySidebarListPage from "@/modules/client/pages/CategorySidebarListPage";
import dynamic from "next/dynamic";


export const metadata = {
  title: "Danh mục Tin tức | Bất động sản sổ đỏ",
  description: "Duyệt tìm tin tức bất động sản theo danh mục: tin tức, hướng dẫn, kiến thức, mẹo hay, công nghệ.",
};

export default function CategorySidebarApp() {
  return (
    <ClientLayout>
      <CategorySidebarListPage />
    </ClientLayout>
  );
}
