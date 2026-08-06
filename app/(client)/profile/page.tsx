import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import Profile from "@/modules/client/users/components/Profile";

export default function ProfilePage() {
  return (
    <ClientLayout>
      <div className="container mx-auto py-8 px-4">
        <Profile />
      </div>
    </ClientLayout>
  );
}