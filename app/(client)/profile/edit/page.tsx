import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import { ProfileEdit } from "@/modules/client/users/components/ProfileEdit";

export default function ProfileEditApp() {
  return (
    <ClientLayout>
      <div className="container mx-auto py-8 px-4">
        <ProfileEdit />
      </div>
    </ClientLayout>
  );
}