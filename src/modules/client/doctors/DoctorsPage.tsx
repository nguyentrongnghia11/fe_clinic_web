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

  return <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
    <section className="mx-auto max-w-7xl">
      <header className="border-b border-slate-200 bg-white px-6 py-10 lg:px-12">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-emerald-700">Đội ngũ chuyên môn</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">Chọn bác sĩ khám</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Tra cứu bác sĩ theo cơ sở và chuyên khoa, sau đó chọn bác sĩ phù hợp để tiếp tục đặt lịch.</p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="h-fit border border-slate-200 bg-white p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between"><h2 className="font-bold text-charcoal-900">Bộ lọc</h2><button onClick={clearFilters} className="text-xs font-bold text-brand">Xóa tất cả</button></div>
          <form onSubmit={submitSearch} className="mt-5 space-y-2"><label className="text-xs font-semibold uppercase text-slate-500">Tên bác sĩ</label><div className="flex gap-2"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nhập tên bác sĩ..." className="min-w-0 flex-1 border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"/><button className="bg-emerald-700 px-4 text-sm font-semibold text-white">Tìm</button></div></form>
          <label className="mt-5 block text-xs font-semibold uppercase text-slate-500">Cơ sở<select value={branchId} onChange={(event) => { setSelectedBranchId(event.target.value); router.push(event.target.value ? `/bac-si?branchId=${event.target.value}` : '/bac-si') }} className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 text-sm font-normal normal-case text-slate-800 outline-none"><option value="">Tất cả cơ sở</option>{navigation?.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
          <label className="mt-5 block text-xs font-semibold uppercase text-slate-500">Kinh nghiệm<select value={experience} onChange={(event) => setExperience(event.target.value)} className="mt-2 h-11 w-full border border-slate-300 bg-white px-3 text-sm font-normal normal-case text-slate-800 outline-none"><option value="all">Tất cả kinh nghiệm</option><option value="under5">Dưới 5 năm</option><option value="5to10">5–10 năm</option><option value="over10">Trên 10 năm</option></select></label>
          <div className="mt-6 border-t border-neutral-100 pt-5"><p className="mb-3 text-xs font-bold uppercase text-neutral-400">Chuyên khoa</p><div className="max-h-72 space-y-1 overflow-y-auto">{navigation?.departments.flatMap((department) => department.specialties.map((specialty) => <Link key={specialty.id} href={`/bac-si?${branchId ? `branchId=${branchId}&` : ''}departmentId=${department.id}&specialtyId=${specialty.id}`} className={`block rounded-lg px-3 py-2 text-sm ${querySpecialtyId === specialty.id ? 'bg-emerald-50 font-bold text-brand' : 'text-neutral-600 hover:bg-neutral-50'}`}>{specialty.name}</Link>))}</div></div>
        </aside>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-600"><strong className="text-slate-950">{visibleDoctors.length}</strong> bác sĩ phù hợp</p><select value={sort} onChange={(event) => setSort(event.target.value)} className="border border-slate-300 bg-white px-4 py-2 text-sm"><option value="featured">Bác sĩ nổi bật</option><option value="rating">Đánh giá cao nhất</option><option value="experience">Kinh nghiệm giảm dần</option></select></div>
          {isLoading ? <div className="grid gap-5 md:grid-cols-2">{[1,2,3,4].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div> : isError ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center text-sm text-rose-700">Không tải được danh sách bác sĩ.<button onClick={() => void refetch()} className="ml-2 font-bold underline">Thử lại</button></div> : visibleDoctors.length ? <><div className="grid gap-5 md:grid-cols-2">{paginatedDoctors.map((doctor) => {
            const specialty = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty
            const branch = doctor.branchAssignments.find((item) => item.isPrimary)?.branch ?? doctor.branchAssignments[0]?.branch
            return <article key={doctor.id} className="flex min-h-64 flex-col border border-slate-200 border-l-4 border-l-emerald-700 bg-white p-5 transition hover:shadow-md"><div className="flex gap-4"><div className="grid h-16 w-16 shrink-0 place-items-center bg-slate-100 text-xl font-semibold text-emerald-800">{doctor.fullName.trim().split(/\s+/).at(-1)?.charAt(0)}</div><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{specialty?.name ?? doctor.department?.name ?? 'Đa khoa'}</p><h2 className="mt-1 text-lg font-semibold text-slate-950">{doctor.academicRank ? `${doctor.academicRank} ` : 'BS. '}{doctor.fullName}</h2><p className="mt-1 text-sm text-slate-500">{branch?.name ?? 'Hệ thống MediLink'}</p></div></div><p className="mt-5 line-clamp-2 flex-1 text-sm leading-6 text-slate-600">{doctor.biography || 'Bác sĩ chuyên khoa có kinh nghiệm trong thăm khám và điều trị.'}</p><dl className="mt-5 grid grid-cols-2 border-y border-slate-100 py-3 text-sm"><div><dt className="text-xs text-slate-400">Kinh nghiệm</dt><dd className="mt-1 font-medium text-slate-800">{doctor.experienceYears} năm</dd></div><div><dt className="text-xs text-slate-400">Đánh giá</dt><dd className="mt-1 font-medium text-slate-800">{doctor.ratingAverage.toFixed(1)}/5 ({doctor.ratingCount})</dd></div></dl><div className="mt-5 flex items-center justify-between gap-4"><p className="text-sm text-slate-500">Phí khám <strong className="ml-1 text-emerald-700">{Number(doctor.consultationFee).toLocaleString('vi-VN')}đ</strong></p><Link href={`/dat-lich?type=doctor&doctor=${doctor.id}${branch?.id ? `&branchId=${branch.id}` : ''}`} className="bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">Chọn bác sĩ</Link></div></article>
          })}</div>{totalPages > 1 && <div className="mt-7 flex items-center justify-center gap-3"><button disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Trước</button><span className="text-sm text-neutral-500">Trang <strong>{page}</strong>/{totalPages}</span><button disabled={page === totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40">Sau</button></div>}</> : <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center text-sm text-neutral-500">Không tìm thấy bác sĩ phù hợp với bộ lọc.</div>}
        </section>
      </div>
    </section>
  </main>
}
