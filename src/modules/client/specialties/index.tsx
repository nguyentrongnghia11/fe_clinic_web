"use client";

import { useState } from "react";
import { useNavigationQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useSpecialties as useSpecialtiesQuery } from "./hooks/useSpecialties";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { SpecialtyHeader } from "./components/SpecialtyHeader";
import { SpecialtyCard } from "./components/SpecialtyCard";

export default function SpecialtiesPage() {
  const branchId = useDirectoryStore((state) => state.selectedBranchId);
  const setBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const [search, setSearch] = useState("");

  const { data: navigationData } = useNavigationQuery();
  const { data: specialties, isLoading, isError, refetch } = useSpecialtiesQuery(branchId || undefined);

  const filteredSpecialties = (specialties || []).filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <main className="min-h-screen bg-slate-50/50 px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SpecialtyHeader
          search={search}
          setSearch={setSearch}
          branchId={branchId}
          setBranchId={setBranchId}
          navigationData={navigationData}
        />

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
              <SpecialtyCard key={specialty.id} specialty={specialty} index={index} branchId={branchId} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
