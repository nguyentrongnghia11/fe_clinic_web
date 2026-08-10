import type { Metadata } from 'next'
import SpecialtiesPage from '@/modules/client/specialties/SpecialtiesPage'

export const metadata: Metadata = { title: 'Chuyên khoa | MediLink Global', description: 'Danh sách khoa và chuyên khoa tại hệ thống MediLink.' }
export default function Page() { return <SpecialtiesPage /> }
