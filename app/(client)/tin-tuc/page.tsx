import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import PostListClient from "@/modules/client/post";

export const metadata = {
  title: "Tin tức & Kiến thức y khoa | VitaCare Clinic",
  description: "Cập nhật nhanh chóng tin tức y tế, kiến thức sức khỏe, cẩm nang phòng bệnh và công nghệ y khoa tại VitaCare Clinic.",
};

export default function TinTucApp() {
  return (
    <ClientLayout>
      <PostListClient />
    </ClientLayout>
  );
}
