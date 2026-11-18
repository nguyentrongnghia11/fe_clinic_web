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
    <main className="w-full min-h-screen bg-[#f5f8f5]">
      <SpecialtyHeader
        search={search}
        setSearch={setSearch}
        branchId={branchId}
        setBranchId={setBranchId}
        navigationData={navigationData}
      />

      <div className="container-luxury py-10 lg:py-12">
        {/* Content list */}
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-44 animate-pulse rounded-xl bg-white shadow-xs" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl bg-rose-50 p-8 sm:p-10 text-center text-sm text-rose-700">
            Không tải được danh mục chuyên khoa.
            <button onClick={() => void refetch()} className="ml-2 font-bold underline cursor-pointer">
              Thử lại
            </button>
          </div>
        ) : filteredSpecialties.length === 0 ? (
          <div className="rounded-2xl bg-gray-50 p-8 sm:p-12 text-center text-sm text-slate-500">
            Không tìm thấy chuyên khoa nào phù hợp với từ khóa "{search}".
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSpecialties.map((specialty, index) => (
              <SpecialtyCard key={specialty.id} specialty={specialty} index={index} branchId={branchId} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
