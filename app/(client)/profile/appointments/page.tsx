import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import { ProfileAppointments } from "@/modules/client/users/components/ProfileAppointments";

export default function ProfileAppointmentsPage() {
  return <ClientLayout><main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6"><ProfileAppointments /></main></ClientLayout>;
}
