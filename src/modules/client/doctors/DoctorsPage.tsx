"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface Doctor {
  id: string;
  _id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  bio: string;
  specialtyName: string;
  deptName: string;
  experienceYears?: number;
  avatarUrl?: string;
  rating?: number;
}

const SPECIALTIES = [
  "Tất cả chuyên khoa",
  "Nội Tổng Quát",
  "Tim Mạch",
  "Nhi Khoa",
  "Thần Kinh",
  "Sản Phụ Khoa",
  "Da Liễu",
];

const DoctorsPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const queryParam = searchParams.get("q") || "";
  const specialtyParam = searchParams.get("specialty") || "Tất cả chuyên khoa";
  const provinceParam = searchParams.get("province") || "";

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [selectedSpecialty, setSelectedSpecialty] = useState(specialtyParam);
  const [selectedExperience, setSelectedExperience] = useState("Tất cả kinh nghiệm");
  const [sortBy, setSortBy] = useState("Phổ biến nhất");

  // Fetch doctors on mount
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/doctors`);
        const data = await res.json();
        if (data && data.doctors) {
          // Enrich doctors with mock ratings and avatars if missing
          const enriched = data.doctors.map((doc: any, index: number) => ({
            ...doc,
            rating: doc.rating || parseFloat((4.5 + (index % 6) * 0.1).toFixed(1)),
            experienceYears: doc.experienceYears || (5 + (index % 15)),
            avatarUrl: doc.avatarUrl || `https://lh3.googleusercontent.com/aida-public/${
              index % 2 === 0
                ? "AB6AXuAK2RCpBNrkrgPzqUxS_0SYIOXe1Lw2xqu4SYQkya-tetMZqSStq4ENq3F_iqdAoC6_2s_MnhqA4cgaAXBsa4oBrX6VbmAkK2LAePGL6LMcNkpmi43XasW8fPSDXssxfrcLSx5MYIf9zG1ON1Og9lJRT6-q6f43r6rHXpoF9-CtcsIzZVWlGIdSDsaeX-MD81Jo3xwPETNvIpPuRZyAyjvKXf55r3j3y62PKrlGRwNe-A05heYIUqGyZYqIp82kJ4c2eWaRRvQL"
                : "AB6AXuCJGsbJ63Kv00xuTKXAGSW4ZJnr6R8ey3IUUfu7nEuiRWvlIRVEHeBuX7BPBKCZnVQgjko-HjNukDZtzXQ8GH9UDBIPUdEXopNdXCoDQ5Jh1TTX-ERm2gWAAQeTiUjhA0goWl8rIc-pgJ07ZUS_B0MepRU910AuXJzgcLWgp2Ml5Nc0oC61xd7IdwlKji7jiyhz8qKPWhpg0MSH5uiyVzdQ6pQK9Pld1N23Ebi8om1JKqa7Qh0NDXitO03bWXLdjPR79TPk2r4e"
            }`,
            bio: doc.bio || `Bác sĩ chuyên khoa giàu kinh nghiệm, chuyên sâu trong việc chẩn đoán và điều trị nội trú, ngoại trú tận tâm.`,
          }));
          setDoctors(enriched);
        }
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  // Sync params when they change externally
  useEffect(() => {
    setSearchQuery(queryParam);
    setSelectedSpecialty(specialtyParam);
  }, [queryParam, specialtyParam]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedSpecialty("Tất cả chuyên khoa");
    setSelectedExperience("Tất cả kinh nghiệm");
    router.push("/bac-si");
  };

  // Filter and sort logic
  const filteredDoctors = doctors
    .filter((doc) => {
      // 1. Search Query
      const matchSearch =
        !searchQuery ||
        doc.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.specialtyName.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Specialty
      const matchSpecialty =
        selectedSpecialty === "Tất cả chuyên khoa" ||
        doc.specialtyName.toLowerCase() === selectedSpecialty.toLowerCase() ||
        doc.deptName.toLowerCase() === selectedSpecialty.toLowerCase();

      // 3. Experience
      const exp = doc.experienceYears || 0;
      let matchExperience = true;
      if (selectedExperience === "Dưới 5 năm") {
        matchExperience = exp < 5;
      } else if (selectedExperience === "5 - 10 năm") {
        matchExperience = exp >= 5 && exp <= 10;
      } else if (selectedExperience === "Trên 10 năm") {
        matchExperience = exp > 10;
      }

      return matchSearch && matchSpecialty && matchExperience;
    })
    .sort((a, b) => {
      if (sortBy === "Đánh giá cao nhất") {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === "Kinh nghiệm giảm dần") {
        return (b.experienceYears || 0) - (a.experienceYears || 0);
      }
      // default: Phổ biến nhất (by id)
      return a.id.localeCompare(b.id);
    });

  return (
    <div className="bg-neutral-50 text-on-surface font-body-md min-h-screen">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Banner Section */}
        <section className="relative mb-12 rounded-3xl overflow-hidden bg-gradient-to-r from-brand to-emerald-800 p-8 lg:p-16 flex flex-col items-center text-center shadow-luxury">
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAHxvrS7DbB5cslGY2ar1ILs0nhhc2r31fIbupCuEiRO4fBH9lZypdYurJyvp3SxltjxqSRUORt8rp_SZioeeWi6n3WGTZQHpPGxHKEFK34Jk6w99_hQNe6lj0BvGlOlp7pZU7VqawLZ7nfroYEuggYWs4PlhkIysCTq9gSVAcC977M3p1DpjvXMVxlQGuFuwXp_6uul3kj_aADXhaTK60rQUmFP-U7euKQHEzf9lv75TrL_TdF_2--qZFaTQW0hfsL7Kz-WEF3')" }} />
          <div className="relative z-10 max-w-2xl text-white space-y-4">
            <span className="text-xs font-bold tracking-widest uppercase bg-white/20 px-3.5 py-1.5 rounded-full inline-block">
              CHĂM SÓC CHUYÊN NGHIỆP
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black leading-tight">Tìm kiếm bác sĩ phù hợp với bạn</h1>
            <p className="text-sm sm:text-base text-white/80">Kết nối với hơn 50 chuyên gia y tế hàng đầu tại mạng lưới bệnh viện của MediLink.</p>
          </div>
        </section>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full lg:w-72 shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-soft">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-charcoal-900">Bộ lọc</h3>
                  <button onClick={handleClearFilters} className="text-brand font-bold text-sm hover:underline">
                    Xóa tất cả
                  </button>
                </div>

                {/* Search query input */}
                <div className="mb-6 space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Từ khóa</label>
                  <div className="flex items-center bg-neutral-100 px-3 py-2 rounded-xl border border-neutral-200">
                    <svg className="w-4 h-4 text-neutral-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      className="bg-transparent border-none p-0 focus:ring-0 text-sm text-charcoal-800 outline-none w-full"
                      placeholder="Tên hoặc chuyên khoa..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                {/* Specialty Filter */}
                <div className="mb-6 space-y-3">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Chuyên khoa</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {SPECIALTIES.map((spec) => (
                      <label key={spec} className="flex items-center gap-3 cursor-pointer group">
                        <input
                          className="w-5 h-5 rounded border-neutral-300 text-brand focus:ring-brand"
                          type="checkbox"
                          checked={selectedSpecialty.toLowerCase() === spec.toLowerCase()}
                          onChange={() => {
                            setSelectedSpecialty(
                              selectedSpecialty.toLowerCase() === spec.toLowerCase()
                                ? "Tất cả chuyên khoa"
                                : spec
                            );
                          }}
                        />
                        <span className={`text-sm transition-colors ${selectedSpecialty.toLowerCase() === spec.toLowerCase() ? "text-brand font-bold" : "text-neutral-600 group-hover:text-brand"}`}>
                          {spec}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Experience Filter */}
                <div className="mb-6 space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Kinh nghiệm</label>
                  <select
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800 appearance-none cursor-pointer"
                    value={selectedExperience}
                    onChange={(e) => setSelectedExperience(e.target.value)}
                  >
                    <option>Tất cả kinh nghiệm</option>
                    <option>Dưới 5 năm</option>
                    <option>5 - 10 năm</option>
                    <option>Trên 10 năm</option>
                  </select>
                </div>
              </div>

              {/* Promo Card */}
              <div className="bg-brand rounded-2xl p-6 text-white relative overflow-hidden shadow-luxury">
                <div className="absolute inset-0 opacity-10 pointer-events-none bg-radial" />
                <div className="relative z-10 space-y-4">
                  <h4 className="text-lg font-bold">Tư vấn từ xa 24/7</h4>
                  <p className="text-xs text-white/80 leading-relaxed">Kết nối nhanh chóng với bác sĩ của bạn mọi lúc, mọi nơi qua cuộc gọi video chất lượng cao.</p>
                  <Link href="/dat-lich" className="bg-white text-brand px-4 py-2.5 rounded-xl font-bold text-xs inline-block hover:bg-neutral-100 transition-colors shadow-md">
                    Đặt lịch khám ngay
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* Doctor List Content */}
          <div className="flex-grow space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-neutral-500 text-sm">
                Hiển thị <span className="font-bold text-charcoal-900">{filteredDoctors.length}</span> bác sĩ phù hợp
              </p>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-xs text-neutral-400">Sắp xếp theo:</span>
                <select
                  className="bg-transparent border-none font-bold text-brand focus:ring-0 cursor-pointer text-sm outline-none"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option>Phổ biến nhất</option>
                  <option>Đánh giá cao nhất</option>
                  <option>Kinh nghiệm giảm dần</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-neutral-200 h-64 animate-pulse space-y-4">
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-neutral-200 rounded-full" />
                      <div className="flex-1 space-y-2 py-2">
                        <div className="h-4 bg-neutral-200 rounded w-1/3" />
                        <div className="h-5 bg-neutral-200 rounded w-2/3" />
                      </div>
                    </div>
                    <div className="h-4 bg-neutral-200 rounded w-full" />
                    <div className="h-10 bg-neutral-200 rounded w-1/3 pt-4" />
                  </div>
                ))}
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-neutral-200 text-center shadow-soft">
                <svg className="w-16 h-16 text-neutral-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-bold text-charcoal-900 mb-1">Không tìm thấy bác sĩ nào</h3>
                <p className="text-neutral-500 text-sm">Vui lòng điều chỉnh hoặc xóa bộ lọc để tìm kiếm lại.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white p-6 rounded-2xl border border-neutral-200 hover:border-brand hover:shadow-soft-lg transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex gap-4 mb-6">
                        <div className="w-20 h-20 rounded-full overflow-hidden shrink-0 border-2 border-neutral-100">
                          <img className="w-full h-full object-cover" alt={doc.displayName} src={doc.avatarUrl} />
                        </div>
                        <div className="flex-grow space-y-1">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-brand rounded uppercase tracking-wider">
                              {doc.specialtyName}
                            </span>
                            <div className="flex items-center gap-1 text-amber-500">
                              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              <span className="text-xs font-bold text-charcoal-800">{doc.rating}</span>
                            </div>
                          </div>
                          <h3 className="font-bold text-lg text-charcoal-900 leading-tight">{doc.displayName}</h3>
                          <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight">MÃ: {doc.id.slice(-8).toUpperCase()}</p>
                        </div>
                      </div>
                      <p className="text-neutral-500 text-sm leading-relaxed line-clamp-3 mb-6">
                        {doc.bio}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-neutral-100 pt-6 mt-auto">
                      <div className="flex flex-col">
                        <span className="text-[9px] text-neutral-400 font-bold uppercase">Kinh nghiệm</span>
                        <span className="font-bold text-charcoal-900 text-sm">{doc.experienceYears} năm</span>
                      </div>
                      <Link href={`/dat-lich?doctor=${doc.id}`} className="bg-brand text-white px-6 py-2.5 rounded-xl font-bold text-xs hover:bg-emerald-700 transition-colors shadow-md">
                        Đặt lịch ngay
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorsPage;
