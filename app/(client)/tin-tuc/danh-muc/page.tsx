import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import CategorySidebarList from "@/modules/client/post/components/CategorySidebarList";

export const metadata = {
  title: "Danh mục Tin tức Y tế | VitaCare Clinic",
  description: "Duyệt tìm tin tức y khoa theo danh mục: cẩm nang y tế, kiến thức sức khỏe, phòng chống bệnh lý, công nghệ y khoa.",
};

export default function CategorySidebarApp() {
  return (
    <ClientLayout>
      <CategorySidebarList />
    </ClientLayout>
  );
}
