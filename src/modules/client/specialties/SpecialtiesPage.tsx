'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/modules/client/common/components/ui'
import { motion } from 'framer-motion'
import {
  Search,
  Stethoscope,
  ArrowRight,
  Sparkles,
  Building2,
} from 'lucide-react'
import { useNavigationQuery, useSpecialtiesQuery } from '@/modules/client/directory/hooks/useDirectory'
import { useDirectoryStore } from '@/modules/client/directory/stores/directory.store'

export default function SpecialtiesPage() {
  const branchId = useDirectoryStore((state) => state.selectedBranchId)
  const setBranchId = useDirectoryStore((state) => state.setSelectedBranchId)
  const [search, setSearch] = useState('')

  const { data: navigationData } = useNavigationQuery()
  const { data: specialties, isLoading, isError, refetch } = useSpecialtiesQuery(branchId || undefined)

  const filteredSpecialties = (specialties || []).filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.description && s.description.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <main className="min-h-screen bg-slate-50/50 px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header banner */}
        <header className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-800 to-cyan-900 px-6 py-8 sm:py-12 text-white shadow-xl lg:px-14">
          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Hệ thống Chuyên khoa
            </span>
            <h1 className="mt-3 sm:mt-4 text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight">
              Danh mục Chuyên khoa
            </h1>
            <p className="mt-2.5 sm:mt-4 text-sm sm:text-base leading-relaxed text-white/80">
              Chọn chuyên khoa phù hợp để tìm kiếm bác sĩ chuyên khoa giàu kinh nghiệm và đặt lịch khám nhanh chóng.
            </p>
          </div>
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
        </header>

        {/* Filters */}
        <div className="mt-6 sm:mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md w-full flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm chuyên khoa..."
              className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={branchId}
              onChange={(event) => setBranchId(event.target.value)}
              className="h-11 w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Tất cả cơ sở phòng khám</option>
              {navigationData?.branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content list */}
        {isLoading ? (
          <div className="mt-6 sm:mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-56 animate-pulse rounded-2xl bg-white shadow-sm border border-slate-100" />
            ))}
          </div>
        ) : isError ? (
          <div className="mt-6 sm:mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-8 sm:p-10 text-center text-sm text-rose-700">
            Không tải được danh mục chuyên khoa.
            <button onClick={() => void refetch()} className="ml-2 font-bold underline cursor-pointer">
              Thử lại
            </button>
          </div>
        ) : filteredSpecialties.length === 0 ? (
          <div className="mt-6 sm:mt-8 rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 text-center text-slate-500">
            Không tìm thấy chuyên khoa nào phù hợp với từ khóa "{search}".
          </div>
        ) : (
          <div className="mt-6 sm:mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSpecialties.map((specialty, index) => (
              <motion.section
                key={specialty.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: index * 0.03 }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm transition hover:border-emerald-500/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                      <Stethoscope className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {specialty.doctorCount ? `${specialty.doctorCount} bác sĩ` : 'Đang trực'}
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg sm:text-xl font-bold text-slate-900 transition group-hover:text-emerald-700">
                    {specialty.name}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-500">
                    {specialty.description || 'Khám và tư vấn chuyên sâu cùng đội ngũ bác sĩ chuyên khoa giàu kinh nghiệm.'}
                  </p>
                </div>

                <div className="mt-5 sm:mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <Link
                    href={`/bac-si?specialtyId=${specialty.id}${branchId ? `&branchId=${branchId}` : ''}`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-600 transition group-hover:text-emerald-700"
                  >
                    <span>Xem bác sĩ</span>
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>

                  <Button
                    href={`/dat-lich?type=specialty&specialtyId=${specialty.id}${branchId ? `&branchId=${branchId}` : ''}`}
                    size="sm"
                  >
                    Đặt lịch ngay
                  </Button>
                </div>
              </motion.section>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
