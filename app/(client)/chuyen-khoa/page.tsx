import type { Metadata } from 'next'
import ClientLayout from "@/modules/client/common/layouts/ClientLayout";
import SpecialtiesPage from "@/modules/client/specialties";

export const metadata: Metadata = { title: 'Chuyên khoa | VitaCare', description: 'Danh sách khoa và chuyên khoa tại hệ thống VitaCare.' }
export default function Page() {
  return (
    <ClientLayout>
      <SpecialtiesPage />
    </ClientLayout>
  )
}
