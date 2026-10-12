import { Suspense } from "react";
import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import PackageDetailClient from "@/modules/client/services/components/PackageDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return {
    title: "Chi Tiết Gói Khám & Dịch Vụ - VitaCare Clinic",
    description: "Xem chi tiết bảng giá, quy trình khám, danh sách bác sĩ phụ trách và đặt lịch khám gói dịch vụ y tế tại VitaCare Clinic.",
  };
}

export default async function PackageDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <ClientLayout>
      <Suspense fallback={<div className="min-h-screen bg-[#fcfefe] py-20 text-center text-xs text-slate-400">Đang tải thông tin gói khám...</div>}>
        <PackageDetailClient slug={slug} />
      </Suspense>
    </ClientLayout>
  );
}
