import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import DetailPropertyPost from "@/modules/client/property/DetailPropertyPost";

interface ViewPropertyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ViewPropertyPageProps) {
  const { slug } = await params;
  return {
    title: `Xem bất động sản: ${slug}`,
  };
}

export default async function ViewPropertyPage({ params }: ViewPropertyPageProps) {
  const { slug } = await params;
  return (
    <ClientLayout>
      <DetailPropertyPost slug={slug} />
    </ClientLayout>
  );
}
