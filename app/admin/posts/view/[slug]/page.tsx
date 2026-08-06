import ViewPost from "@/modules/admin/posts/components/ViewPost";
import AdminLayout from "@/modules/admin/common/layouts/AdminLayout";

interface ViewPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ViewPostPageProps) {
  const { slug } = await params;
  return {
    title: `Xem bài viết: ${slug} | Admin`,
  };
}

export default async function ViewPostPage({ params }: ViewPostPageProps) {
  const { slug } = await params;
  return (
    <AdminLayout>
      <ViewPost slug={slug} />
    </AdminLayout>
  );
}
