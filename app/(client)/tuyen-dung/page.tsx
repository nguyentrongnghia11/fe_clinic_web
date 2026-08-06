import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import RecruitmentClient from "@/modules/client/recruitment/RecruitmentClient";

export const metadata = {
  title: "Tuyển dụng | Môi giới Bất động sản Sổ đỏ",
  description:
    "Tuyển chuyên viên môi giới bất động sản và trưởng nhóm kinh doanh. Không cần kinh nghiệm, đào tạo từ đầu, hoa hồng cạnh tranh.",
};

export default function RecruitmentPage() {
  return (
    <ClientLayout>
      <RecruitmentClient />
    </ClientLayout>
  );
}
