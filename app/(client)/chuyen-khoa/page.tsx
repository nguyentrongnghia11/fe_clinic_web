import type { Metadata } from 'next'
import SpecialtiesPage from '@/modules/client/specialties/SpecialtiesPage'

export const metadata: Metadata = { title: 'Chuyên khoa | VitaCare', description: 'Danh sách khoa và chuyên khoa tại hệ thống VitaCare.' }
export default function Page() { return <SpecialtiesPage /> }
