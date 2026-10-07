'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { SlidersHorizontal, Search, X } from 'lucide-react'
import { useDoctorsQuery, useNavigationQuery } from '@/modules/client/directory/hooks/useDirectory'
import { useDirectoryStore } from '@/modules/client/directory/stores/directory.store'
import { findBranchBySlugOrId, getBranchSlug, getDoctorSlug } from '@/common/utils/slug'

const DEFAULT_DOCTOR_AVATARS = [
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1594824813570-889025e11406?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80',
]

const getDoctorAvatar = (avatarUrl?: string | null, doctorId?: string | number, index: number = 0) => {
  if (avatarUrl && avatarUrl.trim()) return avatarUrl
  const hash = String(doctorId || index).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return DEFAULT_DOCTOR_AVATARS[hash % DEFAULT_DOCTOR_AVATARS.length]
}

const formatDoctorDisplayName = (fullName: string, academicRank?: string | null) => {
  const raw = (fullName || '').trim()
  const cleanName = raw
    .replace(/^(Phó\s+Giáo\s+sư|Giáo\s+sư|Tiến\s+sĩ|Thạc\s+sĩ|Bác\s+sĩ\s+CKII|Bác\s+sĩ\s+CKI|Bác\s+sĩ|PGS\.?\s*TS\.?\s*BS\.?|PGS\.?\s*TS\.?|PGS\.?|GS\.?\s*TS\.?\s*BS\.?|GS\.?\s*TS\.?|GS\.?|TS\.?\s*BS\.?|TS\.?|ThS\.?\s*BS\.?|ThS\.?|BS\.?\s*CKII|BS\.?\s*CKI|BS\.?|CKII|CKI|,\s*|\.\s*|\s+)+/gi, '')
    .trim()

  const rankStr = (academicRank || '').trim()

  if (rankStr) {
    let r = rankStr
      .replace(/Phó\s+Giáo\s+sư/gi, 'PGS.')
      .replace(/Giáo\s+sư/gi, 'GS.')
      .replace(/Tiến\s+sĩ/gi, 'TS.')
      .replace(/Thạc\s+sĩ/gi, 'ThS.')
      .replace(/Bác\s+sĩ\s+CKII/gi, 'BS. CKII')
      .replace(/Bác\s+sĩ\s+CKI/gi, 'BS. CKI')
      .replace(/Bác\s+sĩ/gi, 'BS.')
      .replace(/,\s*/g, ' ')
      .replace(/\.+/g, '.')
      .replace(/\s+/g, ' ')
      .trim()

    if (!/BS\b/i.test(r)) {
      r = `${r} BS.`
    }
    r = r.replace(/\s*BS\.?$/i, ' BS')
    return `${r} ${cleanName}`
  }

  const prefixMatch = raw.match(/^(Phó\s+Giáo\s+sư|Giáo\s+sư|Tiến\s+sĩ|Thạc\s+sĩ|PGS|GS|TS|ThS|BS|Bác sĩ)/i)
  if (prefixMatch) {
    let prefix = raw.slice(0, raw.length - cleanName.length).trim()
    prefix = prefix
      .replace(/Phó\s+Giáo\s+sư/gi, 'PGS.')
      .replace(/Giáo\s+sư/gi, 'GS.')
      .replace(/Tiến\s+sĩ/gi, 'TS.')
      .replace(/Thạc\s+sĩ/gi, 'ThS.')
      .replace(/Bác\s+sĩ/gi, 'BS.')
      .replace(/,\s*/g, ' ')
      .replace(/\.+/g, '.')
      .replace(/\s+/g, ' ')
      .trim()
    return `${prefix} ${cleanName}`
  }

  return `BS. ${cleanName}`
}

export default function DoctorsPage() {
  const router = useRouter()
  const params = useSearchParams()
  const queryBranchParam = params.get('branch') || params.get('branchId') || ''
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
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const { data: navigation } = useNavigationQuery()

  // Ánh xạ slug/mã hoặc ID trên URL về chi nhánh chính xác
  const matchedBranch = useMemo(() => {
    return findBranchBySlugOrId(navigation?.branches, queryBranchParam)
  }, [navigation?.branches, queryBranchParam])

  const branchId = matchedBranch?.id || (queryBranchParam.length === 36 ? queryBranchParam : selectedBranchId)

  const activeBranchSlug = useMemo(() => {
    if (matchedBranch) return getBranchSlug(matchedBranch)
    if (branchId && navigation?.branches) {
      const b = navigation.branches.find((item) => item.id === branchId)
      if (b) return getBranchSlug(b)
    }
    return ''
  }, [matchedBranch, branchId, navigation?.branches])

  const { data: doctors = [], isLoading, isError, refetch } = useDoctorsQuery({ branchId: branchId || undefined, specialtyId: querySpecialtyId, q: querySearch || undefined })

  useEffect(() => {
    if (matchedBranch?.id) setSelectedBranchId(matchedBranch.id)
    setSearch(querySearch || doctorSearch)
  }, [matchedBranch, querySearch, doctorSearch, setSelectedBranchId])

  const visibleDoctors = useMemo(() => doctors.filter((doctor) => {
    const primary = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty
    const normalized = search.trim().toLocaleLowerCase('vi')
    const matchesText = !normalized || `${doctor.fullName} ${primary?.name ?? ''}`.toLocaleLowerCase('vi').includes(normalized)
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
    next.delete('branchId')
    if (activeBranchSlug) next.set('branch', activeBranchSlug)
    search.trim() ? next.set('q', search.trim()) : next.delete('q')
    router.push(`/bac-si?${next.toString()}`)
  }

  function clearFilters() {
    setSearch(''); setExperience('all'); setPage(1); resetDoctorFilters(); router.push('/bac-si')
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
    <section className="mx-auto max-w-7xl">
      <header className="border border-slate-300 bg-white px-6 py-8 rounded-lg shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Đội ngũ chuyên môn</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Chọn bác sĩ khám</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Tra cứu bác sĩ theo cơ sở và chuyên khoa, sau đó chọn bác sĩ phù hợp để tiếp tục đặt lịch.</p>
      </header>

      {/* Nút bật/tắt bộ lọc trên mobile */}
      <div className="mt-4 lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileFilters((prev) => !prev)}
          className="w-full flex items-center justify-between p-3.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-800 shadow-sm transition hover:border-emerald-600 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
            <span>Bộ lọc tìm kiếm bác sĩ</span>
          </span>
          <span className="text-xs text-emerald-700 font-bold">
            {showMobileFilters ? "Thu gọn ▲" : "Mở bộ lọc ▼"}
          </span>
        </button>
      </div>

      <div className="mt-4 lg:mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className={`h-fit border border-slate-300 bg-white p-5 rounded-lg lg:sticky lg:top-24 shadow-sm ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="flex items-center justify-between"><h2 className="font-bold text-slate-900 text-sm">Bộ lọc</h2><button onClick={clearFilters} className="text-xs font-bold text-brand hover:underline">Xóa tất cả</button></div>
          <div className="mt-4 space-y-1.5">
            <label className="text-xs font-bold uppercase text-slate-500">Tên bác sĩ</label>
            <div className="relative">
              <input
                value={search}
                onChange={(event) => {
                  const val = event.target.value
                  setSearch(val)
                  setDoctorSearch(val)
                }}
                placeholder="Nhập tên bác sĩ..."
                className="w-full border border-slate-300 pl-9 pr-8 py-2 text-sm outline-none rounded focus:border-emerald-700 bg-white"
              />
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              {search ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setDoctorSearch('')
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                  title="Xóa tìm kiếm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
          </div>
          <label className="mt-4 block text-xs font-bold uppercase text-slate-500">Cơ sở<select value={branchId || ''} onChange={(event) => {
            const newBranchId = event.target.value;
            setSelectedBranchId(newBranchId);
            const next = new URLSearchParams(params.toString());
            next.delete('branchId');
            if (newBranchId) {
              const br = navigation?.branches.find((b) => b.id === newBranchId);
              next.set('branch', br ? getBranchSlug(br) : newBranchId);
            } else {
              next.delete('branch');
            }
            router.push(next.toString() ? `/bac-si?${next.toString()}` : '/bac-si');
          }} className="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm rounded outline-none text-slate-800"><option value="">Tất cả cơ sở</option>{navigation?.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
          <label className="mt-4 block text-xs font-bold uppercase text-slate-500">Kinh nghiệm<select value={experience} onChange={(event) => setExperience(event.target.value)} className="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm rounded outline-none text-slate-800"><option value="all">Tất cả kinh nghiệm</option><option value="under5">Dưới 5 năm</option><option value="5to10">5–10 năm</option><option value="over10">Trên 10 năm</option></select></label>
          <div className="mt-5 border-t border-slate-200 pt-4"><p className="mb-2 text-xs font-bold uppercase text-slate-500">Chuyên khoa</p><div className="max-h-72 space-y-1 overflow-y-auto">{(navigation?.specialties ?? navigation?.departments ?? []).map((specialty) => <Link key={specialty.id} href={`/bac-si?${activeBranchSlug ? `branch=${activeBranchSlug}&` : ''}specialtyId=${specialty.id}`} className={`block rounded px-2.5 py-1.5 text-sm ${querySpecialtyId === specialty.id ? 'bg-emerald-50 font-bold text-brand' : 'text-slate-600 hover:bg-slate-50'}`}>{specialty.name}</Link>)}</div></div>
        </aside>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-white p-4 border border-slate-300 rounded-lg shadow-sm"><p className="text-sm text-slate-600">Hiển thị <strong className="text-slate-900 font-bold">{visibleDoctors.length}</strong> bác sĩ phù hợp</p><select value={sort} onChange={(event) => setSort(event.target.value)} className="border border-slate-300 bg-white px-3 py-1.5 text-sm rounded text-slate-800 font-medium"><option value="featured">Bác sĩ nổi bật</option><option value="rating">Đánh giá cao nhất</option><option value="experience">Kinh nghiệm giảm dần</option></select></div>
          {isLoading ? <div className="grid gap-5 md:grid-cols-2">{[1, 2, 3, 4].map((item) => <div key={item} className="h-64 animate-pulse rounded-lg bg-white border border-slate-300" />)}</div> : isError ? <div className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700">Không tải được danh sách bác sĩ.<button onClick={() => void refetch()} className="ml-2 font-bold underline">Thử lại</button></div> : visibleDoctors.length ? <><div className="grid gap-5 md:grid-cols-2">{paginatedDoctors.map((doctor, idx) => {
            const specialty = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty
            const branch = doctor.branchAssignments.find((item) => item.isPrimary)?.branch ?? doctor.branchAssignments[0]?.branch
            const displayName = formatDoctorDisplayName(doctor.fullName, doctor.academicRank)
            const avatarSrc = getDoctorAvatar(doctor.avatarUrl, doctor.id, idx)

            return (
              <article
                key={doctor.id}
                className="flex min-h-64 flex-col justify-between border border-slate-200/90 bg-white p-5 rounded-lg shadow-xs transition-all duration-300 hover:border-slate-300 hover:shadow-md group"
              >
                <div>
                  <div className="flex gap-4">
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-16 w-16 shrink-0 rounded-full object-cover border border-slate-300 shadow-sm group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 truncate">
                          {specialty?.name ?? 'Đa khoa'}
                        </p>
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-500 shrink-0 bg-amber-50/90 border border-amber-200/80 px-2 py-0.5 rounded-md">
                          <span>★</span>
                          <span className="text-slate-800">{doctor.ratingAverage.toFixed(1)}</span>
                          {doctor.ratingCount > 0 && (
                            <span className="text-[10px] text-slate-400 font-medium">({doctor.ratingCount})</span>
                          )}
                        </div>
                      </div>
                      <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors">
                        {displayName}
                      </h2>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                        <span>{branch?.name ?? 'VitaCare'}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-medium text-slate-600">
                          {doctor.experienceYears > 0 ? `${doctor.experienceYears} năm KN` : 'Nhiều năm KN'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {doctor.biography || 'Bác sĩ chuyên khoa có kinh nghiệm trong thăm khám và điều trị.'}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500">
                    Phí khám{' '}
                    <strong className="ml-1 text-sm font-bold text-emerald-700">
                      {Number(doctor.consultationFee).toLocaleString('vi-VN')}đ
                    </strong>
                  </p>
                  <Link
                    href={`/dat-lich?type=doctor&doctor=${getDoctorSlug(doctor)}${branch ? `&branch=${getBranchSlug(branch)}` : ''}`}
                    className="border border-emerald-200/90 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 rounded-lg hover:bg-emerald-100 hover:border-emerald-300 active:bg-emerald-200/80 transition-all shadow-2xs"
                  >
                    Chọn bác sĩ
                  </Link>
                </div>
              </article>
            )
          })}</div>{totalPages > 1 && <div className="mt-6 flex items-center justify-center gap-3"><button disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Trước</button><span className="text-xs text-slate-500">Trang <strong>{page}</strong> / {totalPages}</span><button disabled={page === totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Sau</button></div>}</> : <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Không tìm thấy bác sĩ phù hợp với bộ lọc.</div>}
        </section>
      </div>
    </section>
  </main>
}
