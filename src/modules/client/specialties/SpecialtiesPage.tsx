'use client'

import Link from 'next/link'
import { useNavigationQuery } from '@/modules/client/directory/hooks/useDirectory'
import { useDirectoryStore } from '@/modules/client/directory/stores/directory.store'

export default function SpecialtiesPage() {
  const branchId = useDirectoryStore((state) => state.selectedBranchId)
  const setBranchId = useDirectoryStore((state) => state.setSelectedBranchId)
  const { data, isLoading, isError, refetch } = useNavigationQuery()
  return <main className="min-h-screen bg-neutral-50 px-4 py-12 sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl">
    <header className="rounded-3xl bg-gradient-to-r from-brand to-emerald-800 px-6 py-12 text-white lg:px-14"><p className="text-xs font-bold uppercase tracking-[.18em] text-white/75">Danh mục chuyên môn</p><h1 className="mt-3 text-3xl font-black sm:text-5xl">Khoa và chuyên khoa</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-white/80">Chọn chuyên khoa phù hợp để xem bác sĩ và đặt lịch tại cơ sở MediLink.</p></header>
    <div className="mt-8 flex justify-end"><label className="w-full max-w-sm text-xs font-bold uppercase text-neutral-500">Cơ sở ưu tiên<select value={branchId} onChange={(event) => setBranchId(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm font-normal normal-case text-charcoal-800 outline-none"><option value="">Tất cả cơ sở</option>{data?.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label></div>
    {isLoading ? <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div> : isError ? <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center text-sm text-rose-700">Không tải được danh mục chuyên khoa.<button onClick={() => void refetch()} className="ml-2 font-bold underline">Thử lại</button></div> : <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data?.departments.map((department) => <section key={department.id} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-soft"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Khoa</p><h2 className="mt-1 text-xl font-black text-charcoal-900">{department.name}</h2></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 font-black text-brand">+</span></div><p className="mt-3 line-clamp-2 text-sm leading-6 text-neutral-500">{department.description || 'Đội ngũ chuyên môn và dịch vụ khám thuộc hệ thống MediLink.'}</p><div className="mt-5 space-y-2 border-t border-neutral-100 pt-4">{department.specialties.map((specialty) => <Link key={specialty.id} href={`/bac-si?departmentId=${department.id}&specialtyId=${specialty.id}${branchId ? `&branchId=${branchId}` : ''}`} className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-emerald-50 hover:text-brand"><span>{specialty.name}</span><span>→</span></Link>)}</div></section>)}</div>}
  </div></main>
}
