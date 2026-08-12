import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import { ProfileMedicalRecords } from "@/modules/client/users/components/ProfileMedicalRecords";

export default function ProfileMedicalRecordsAliasPage() {
  return (
    <ClientLayout>
      <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
        <ProfileMedicalRecords />
      </main>
    </ClientLayout>
  );
}
