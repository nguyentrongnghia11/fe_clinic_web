import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import { ChangePassword as ChangePasswordPage } from "@/modules/client/users/components/ChangePassword";

export default function ChangePasswordApp() {
  return (
    <ClientLayout>
      <div className="container mx-auto py-8">
        <ChangePasswordPage />
      </div>
    </ClientLayout>
  );
}
