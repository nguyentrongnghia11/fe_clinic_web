import React from "react";
import DetailPropertyPost from "@/modules/client/property/DetailPropertyPost";
import ClientLayout from "@/modules/client/common/layouts/ClientLayout";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function generateMetadata({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  params,
}: {
  params: { slug: string };
}) {
  // Fetch property metadata if needed
  return {
    title: `Chi tiết bất động sản sổ đỏ | Môi giới bất động sản sổ đỏ`,
    description:
      "Thông tin chi tiết về bất động sản sổ đỏ - pháp lý rõ ràng, sổ đỏ chính chủ.",
  };
}

interface PropertyDetailPageProps {
  params: {
    slug: string;
  };
}

export default async function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  const { slug } = await params;
  return (
    <ClientLayout>
      <DetailPropertyPost slug={slug} />
    </ClientLayout>
  );
}
