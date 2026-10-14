"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { useDoctors as useDoctorsQuery } from "./hooks/useDoctors";
import { useNavigationQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { findBranchBySlugOrId, getBranchSlug } from "@/common/utils/slug";
import { DoctorCard } from "./components/DoctorCard";
import { DoctorFilterSidebar } from "./components/DoctorFilterSidebar";

export default function DoctorsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const queryBranchParam = params.get("branch") || params.get("branchId") || "";
  const queryDepartmentId = Number(params.get("departmentId")) || null;
  const querySpecialtyId = Number(params.get("specialtyId")) || null;
  const querySearch = params.get("q") || "";
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const doctorSearch = useDirectoryStore((state) => state.doctorSearch);
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);
  const resetDoctorFilters = useDirectoryStore((state) => state.resetDoctorFilters);
  const [search, setSearch] = useState(querySearch || doctorSearch);
  const [experience, setExperience] = useState("all");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const { data: navigation } = useNavigationQuery();

  // Ánh xạ slug/mã hoặc ID trên URL về chi nhánh chính xác
  const matchedBranch = useMemo(() => {
    return findBranchBySlugOrId(navigation?.branches, queryBranchParam);
  }, [navigation?.branches, queryBranchParam]);

  const branchId = matchedBranch?.id || (queryBranchParam.length === 36 ? queryBranchParam : selectedBranchId);

  const activeBranchSlug = useMemo(() => {
    if (matchedBranch) return getBranchSlug(matchedBranch);
    if (branchId && navigation?.branches) {
      const b = navigation.branches.find((item) => item.id === branchId);
      if (b) return getBranchSlug(b);
    }
    return "";
  }, [matchedBranch, branchId, navigation?.branches]);

  const { data: doctors = [], isLoading, isError, refetch } = useDoctorsQuery({
    branchId: branchId || undefined,
    departmentId: queryDepartmentId || undefined,
    specialtyId: querySpecialtyId,
    q: querySearch || undefined,
  });

  useEffect(() => {
    if (matchedBranch?.id) setSelectedBranchId(matchedBranch.id);
    setSearch(querySearch || doctorSearch);
  }, [matchedBranch, querySearch, doctorSearch, setSelectedBranchId]);

  const visibleDoctors = useMemo(
    () =>
      doctors
        .filter((doctor) => {
          const primary =
            doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty;
          const normalized = search.trim().toLocaleLowerCase("vi");
          const matchesText =
            !normalized || `${doctor.fullName} ${primary?.name ?? ""}`.toLocaleLowerCase("vi").includes(normalized);
          const matchesExperience =
            experience === "under5"
              ? doctor.experienceYears < 5
              : experience === "5to10"
              ? doctor.experienceYears >= 5 && doctor.experienceYears <= 10
              : experience === "over10"
              ? doctor.experienceYears > 10
              : true;
          return matchesText && matchesExperience;
        })
        .sort((a, b) =>
          sort === "rating"
            ? b.ratingAverage - a.ratingAverage
            : sort === "experience"
            ? b.experienceYears - a.experienceYears
            : Number(b.isFeatured) - Number(a.isFeatured)
        ),
    [doctors, experience, search, sort]
  );

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(visibleDoctors.length / pageSize));
  const paginatedDoctors = visibleDoctors.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [branchId, experience, queryDepartmentId, querySpecialtyId, search, sort]);

  const queryTypeParam = params.get("type") || "";
  const isOnlineConsultation = queryTypeParam === "online-consultation";

  function handleBranchChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const newBranchId = event.target.value;
    setSelectedBranchId(newBranchId);
    const next = new URLSearchParams(params.toString());
    next.delete("branchId");
    if (newBranchId) {
      const br = navigation?.branches.find((b) => b.id === newBranchId);
      next.set("branch", br ? getBranchSlug(br) : newBranchId);
    } else {
      next.delete("branch");
    }
    if (queryTypeParam) {
      next.set("type", queryTypeParam);
    }
    router.push(next.toString() ? `/bac-si?${next.toString()}` : "/bac-si");
  }

  function clearFilters() {
    setSearch("");
    setExperience("all");
    setPage(1);
    resetDoctorFilters();
    router.push(isOnlineConsultation ? "/bac-si?type=online-consultation" : "/bac-si");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl">
        <header className="border border-slate-300 bg-white px-6 py-8 rounded-lg shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {isOnlineConsultation ? "Tư vấn trực tuyến 24/7" : "Đội ngũ chuyên môn"}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {isOnlineConsultation ? "Chọn bác sĩ tư vấn online" : "Chọn bác sĩ khám"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {isOnlineConsultation
              ? "Tra cứu bác sĩ theo chuyên khoa và kinh nghiệm, sau đó chọn bác sĩ phù hợp để đặt lịch tư vấn trực tuyến qua video 1:1."
              : "Tra cứu bác sĩ theo cơ sở và chuyên khoa, sau đó chọn bác sĩ phù hợp để tiếp tục đặt lịch."}
          </p>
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
          <DoctorFilterSidebar
            showMobileFilters={showMobileFilters}
            clearFilters={clearFilters}
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setDoctorSearch(val);
            }}
            branchId={branchId || ""}
            handleBranchChange={handleBranchChange}
            navigation={navigation}
            experience={experience}
            setExperience={setExperience}
            querySpecialtyId={querySpecialtyId}
            activeBranchSlug={activeBranchSlug}
          />

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-white p-4 border border-slate-300 rounded-lg shadow-sm">
              <p className="text-sm text-slate-600">
                Hiển thị <strong className="text-slate-900 font-bold">{visibleDoctors.length}</strong> bác sĩ phù hợp
              </p>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="border border-slate-300 bg-white px-3 py-1.5 text-sm rounded text-slate-800 font-medium cursor-pointer"
              >
                <option value="featured">Bác sĩ nổi bật</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="experience">Kinh nghiệm giảm dần</option>
              </select>
            </div>

            {isLoading ? (
              <div className="grid gap-5 md:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="h-64 animate-pulse rounded-lg bg-white border border-slate-300" />
                ))}
              </div>
            ) : isError ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700">
                Không tải được danh sách bác sĩ.
                <button onClick={() => void refetch()} className="ml-2 font-bold underline cursor-pointer">
                  Thử lại
                </button>
              </div>
            ) : visibleDoctors.length ? (
              <>
                <div className="grid gap-5 md:grid-cols-2">
                  {paginatedDoctors.map((doctor, idx) => (
                    <DoctorCard key={doctor.id} doctor={doctor} idx={idx} bookingType={queryTypeParam} />
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-3">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage((value) => Math.max(1, value - 1))}
                      className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Trước
                    </button>
                    <span className="text-xs text-slate-500">
                      Trang <strong>{page}</strong> / {totalPages}
                    </span>
                    <button
                      disabled={page === totalPages}
                      onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                      className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Sau
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                Không tìm thấy bác sĩ phù hợp với bộ lọc.
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
