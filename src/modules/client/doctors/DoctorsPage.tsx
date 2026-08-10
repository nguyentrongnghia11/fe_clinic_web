'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useDoctorsQuery, useNavigationQuery } from '@/modules/client/directory/hooks/useDirectory'
import { useDirectoryStore } from '@/modules/client/directory/stores/directory.store'

export default function DoctorsPage() {
  const router = useRouter()
  const params = useSearchParams()
  const queryBranchId = params.get('branchId') || ''
  const queryDepartmentId = Number(params.get('departmentId')) || null
  const querySpecialtyId = Number(params.get('specialtyId')) || null
  const querySearch = params.get('q') || ''
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId)
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId)
  const doctorSearch = useDirectoryStore((state) => state.doctorSearch)
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch)
  const resetDoctorFilters = useDirectoryStore((state) => state.resetDoctorFilters)
  const [search, setSearch] = useState(querySearch || doctorSearch)
  const [experience, setExperience] = useState('all')
  const [sort, setSort] = useState('featured')
  const [page, setPage] = useState(1)
  const branchId = queryBranchId || selectedBranchId
  const { data: navigation } = useNavigationQuery()
  const { data: doctors = [], isLoading, isError, refetch } = useDoctorsQuery({ branchId: branchId || undefined, departmentId: queryDepartmentId, specialtyId: querySpecialtyId, q: querySearch || undefined })

  useEffect(() => {
    if (queryBranchId) setSelectedBranchId(queryBranchId)
    setSearch(querySearch || doctorSearch)
  }, [queryBranchId, querySearch, doctorSearch, setSelectedBranchId])

  const visibleDoctors = useMemo(() => doctors.filter((doctor) => {
    const primary = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty
    const normalized = search.trim().toLocaleLowerCase('vi')
    const matchesText = !normalized || `${doctor.fullName} ${doctor.department?.name ?? ''} ${primary?.name ?? ''}`.toLocaleLowerCase('vi').includes(normalized)
    const matchesExperience = experience === 'under5' ? doctor.experienceYears < 5 : experience === '5to10' ? doctor.experienceYears >= 5 && doctor.experienceYears <= 10 : experience === 'over10' ? doctor.experienceYears > 10 : true
    return matchesText && matchesExperience
  }).sort((a, b) => sort === 'rating' ? b.ratingAverage - a.ratingAverage : sort === 'experience' ? b.experienceYears - a.experienceYears : Number(b.isFeatured) - Number(a.isFeatured)), [doctors, experience, search, sort])
  const pageSize = 6
  const totalPages = Math.max(1, Math.ceil(visibleDoctors.length / pageSize))
  const paginatedDoctors = visibleDoctors.slice((page - 1) * pageSize, page * pageSize)
  useEffect(() => { setPage(1) }, [branchId, experience, queryDepartmentId, querySpecialtyId, search, sort])

  function submitSearch(event: React.FormEvent) {
    event.preventDefault()
    setDoctorSearch(search)
    const next = new URLSearchParams(params.toString())
    search.trim() ? next.set('q', search.trim()) : next.delete('q')
    router.push(`/bac-si?${next.toString()}`)
  }

  function clearFilters() {
    setSearch(''); setExperience('all'); setPage(1); resetDoctorFilters(); router.push('/bac-si')
  }

  return <main className="min-h-screen bg-neutral-50 px-4 py-10 sm:px-6 lg:px-8">
    <section className="mx-auto max-w-7xl">
      <header className="rounded-3xl bg-gradient-to-r from-brand to-emerald-800 px-6 py-12 text-center text-white shadow-luxury lg:px-16">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-white/80">Chăm sóc chuyên nghiệp</p>
        <h1 className="mt-3 text-3xl font-black sm:text-5xl">Đội ngũ bác sĩ MediLink</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-white/80 sm:text-base">Tìm bác sĩ theo cơ sở, khoa và chuyên khoa từ dữ liệu phòng khám.</p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft lg:sticky lg:top-24">
          <div className="flex items-center justify-between"><h2 className="font-bold text-charcoal-900">Bộ lọc</h2><button onClick={clearFilters} className="text-xs font-bold text-brand">Xóa tất cả</button></div>
          <form onSubmit={submitSearch} className="mt-5 space-y-2"><label className="text-xs font-bold uppercase text-neutral-400">Tên bác sĩ</label><div className="flex gap-2"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nhập tên bác sĩ..." className="min-w-0 flex-1 rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-brand"/><button className="rounded-xl bg-brand px-3 text-sm font-bold text-white">Tìm</button></div></form>
          <label className="mt-5 block text-xs font-bold uppercase text-neutral-400">Cơ sở<select value={branchId} onChange={(event) => { setSelectedBranchId(event.target.value); router.push(event.target.value ? `/bac-si?branchId=${event.target.value}` : '/bac-si') }} className="mt-2 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm font-normal normal-case text-charcoal-800 outline-none"><option value="">Tất cả cơ sở</option>{navigation?.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
          <label className="mt-5 block text-xs font-bold uppercase text-neutral-400">Kinh nghiệm<select value={experience} onChange={(event) => setExperience(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm font-normal normal-case text-charcoal-800 outline-none"><option value="all">Tất cả kinh nghiệm</option><option value="under5">Dưới 5 năm</option><option value="5to10">5–10 năm</option><option value="over10">Trên 10 năm</option></select></label>
          <div className="mt-6 border-t border-neutral-100 pt-5"><p className="mb-3 text-xs font-bold uppercase text-neutral-400">Chuyên khoa</p><div className="max-h-72 space-y-1 overflow-y-auto">{navigation?.departments.flatMap((department) => department.specialties.map((specialty) => <Link key={specialty.id} href={`/bac-si?${branchId ? `branchId=${branchId}&` : ''}departmentId=${department.id}&specialtyId=${specialty.id}`} className={`block rounded-lg px-3 py-2 text-sm ${querySpecialtyId === specialty.id ? 'bg-emerald-50 font-bold text-brand' : 'text-neutral-600 hover:bg-neutral-50'}`}>{specialty.name}</Link>))}</div></div>
        </aside>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-neutral-500"><strong className="text-charcoal-900">{visibleDoctors.length}</strong> bác sĩ phù hợp</p><select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm"><option value="featured">Bác sĩ nổi bật</option><option value="rating">Đánh giá cao nhất</option><option value="experience">Kinh nghiệm giảm dần</option></select></div>
          {isLoading ? <div className="grid gap-5 md:grid-cols-2">{[1,2,3,4].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div> : isError ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center text-sm text-rose-700">Không tải được danh sách bác sĩ.<button onClick={() => void refetch()} className="ml-2 font-bold underline">Thử lại</button></div> : visibleDoctors.length ? <><div className="grid gap-5 md:grid-cols-2">{paginatedDoctors.map((doctor) => {
            const specialty = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty
            const branch = doctor.branchAssignments.find((item) => item.isPrimary)?.branch ?? doctor.branchAssignments[0]?.branch
            return <article key={doctor.id} className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-brand hover:shadow-soft-lg"><div className="flex gap-4"><div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-emerald-50 text-2xl font-black text-brand">{doctor.fullName.trim().split(/\s+/).at(-1)?.charAt(0)}</div><div className="min-w-0"><span className="rounded bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase text-brand">{specialty?.name ?? doctor.department?.name ?? 'Đa khoa'}</span><h2 className="mt-2 text-lg font-bold text-charcoal-900">{doctor.academicRank ? `${doctor.academicRank} ` : 'BS. '}{doctor.fullName}</h2><p className="mt-1 text-xs text-neutral-500">{branch?.name ?? 'Hệ thống MediLink'}</p></div></div><p className="mt-5 line-clamp-3 flex-1 text-sm leading-6 text-neutral-500">{doctor.biography || 'Bác sĩ chuyên khoa giàu kinh nghiệm, tận tâm trong thăm khám và điều trị.'}</p><div className="mt-5 flex items-end justify-between border-t border-neutral-100 pt-5"><div><p className="text-xs text-neutral-400">{doctor.experienceYears} năm kinh nghiệm</p><p className="mt-1 font-bold text-amber-500">★ {doctor.ratingAverage.toFixed(1)} <span className="font-normal text-neutral-400">({doctor.ratingCount})</span></p></div><Link href={`/dat-lich?doctor=${doctor.id}${branch?.id ? `&branchId=${branch.id}` : ''}`} className="rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white">Đặt lịch ngay</Link></div></article>
          })}</div>{totalPages > 1 && <div className="mt-7 flex items-center justify-center gap-3"><button disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Trước</button><span className="text-sm text-neutral-500">Trang <strong>{page}</strong>/{totalPages}</span><button disabled={page === totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Sau</button></div>}</> : <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center text-sm text-neutral-500">Không tìm thấy bác sĩ phù hợp với bộ lọc.</div>}
        </section>
      </div>
    </section>
  </main>
}
