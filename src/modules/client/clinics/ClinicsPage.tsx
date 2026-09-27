"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, MapPin, Phone, ArrowRight, Star, SlidersHorizontal } from "lucide-react";

interface Clinic {
  id: string;
  title: string;
  rating: number;
  type: string;
  address: string;
  phone: string;
  city: string;
  specialties: string[];
  img: string;
}

const CLINICS: Clinic[] = [
  {
    id: "clinic-1",
    title: "Bệnh viện Đa khoa Tâm Anh",
    rating: 4.9,
    type: "Bệnh viện Đa khoa",
    address: "108 Hoàng Như Tiếp, Bồ Đề, Long Biên, Hà Nội",
    phone: "1800 6858",
    city: "Hà Nội",
    specialties: ["Đa khoa", "Nhi khoa", "Tim mạch"],
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAPuSPHT8_a9e8AyULdDFfSsdenCcqJMWtVhUYWpMqzqJg3wS9lIFwR3JIKnCM0ewm1NW_8JQTXm1kSqjLW90d9O--FtauVsQcTKLHR1Kyjooiz7KBcQFkgLcDufNR5O80CrS2I9B22B54EkgFOU0DbR8FE1xaP2zYjeXxbXRBUauyFzD2yqbkvoSf3fX3YzhAx6BVOkfOI2dJCE-38NsDIirNKpedFsmha51NCmQzU6RLMErxUNFvLc04UnHhJrrXjSbLv1vUk",
  },
  {
    id: "clinic-2",
    title: "Bệnh viện Quốc tế Vinmec",
    rating: 4.8,
    type: "Chuyên khoa Quốc tế",
    address: "458 Minh Khai, Vĩnh Tuy, Hai Bà Trưng, Hà Nội",
    phone: "024 3974 3556",
    city: "Hà Nội",
    specialties: ["Đa khoa", "Tim mạch", "Ung bướu"],
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuC88WjjjBNqd9Otw00PEgFS58_vZG76jTb1tlDMkDKZZ3ZXxx7M3lwHJGgk1483kwBX_Hq45CGfdcgrfliMeJw6y50qPSaYg9-ajdXkSlrg4cd04Nc3bOkP-cU_XbmAg0puUO9soC_9_ywjIneIUCCv1bK1_r8NNdr7w64inIEWO7Raq2lSN2_4qwU_OBT9xyCwFgnBeaTvK4zs9sbK50nsLXgHWehFFNr82Oa5OswYzuszHTDAI_ZM6YCvIrpqU_TlvbVXGblI",
  },
  {
    id: "clinic-3",
    title: "Bệnh viện Nhi Trung ương",
    rating: 4.7,
    type: "Bệnh viện Nhi",
    address: "18/879 La Thành, Láng Thượng, Đống Đa, Hà Nội",
    phone: "024 6273 8532",
    city: "Hà Nội",
    specialties: ["Nhi khoa"],
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCwsWB8NmKMF9Tmeo-lOuRrnHgFkM8RwVStcUFFz88Wd9aYjqfkb_T9JpvwuaYuj5LOh6u0zv5-cKvb_fDp0uxKcdfSqWlrFWNMjDYrTBrp5Xz5tqn0-m27PpUKxBpJUWeH2DDKSWbZhYmXOJn7rGHw8U9126vzyZkfiDYcjtOXt3OKM_qr-c_xc_8zBogR6nYXm1gXT8NqmM5vASBMzzkJAIOsH-BswqG_H0KAoLU6OLIptxclOXtXbMlxHRQk98pnFJeeYsbs",
  },
  {
    id: "clinic-4",
    title: "BV Đại học Y Dược TP.HCM",
    rating: 4.6,
    type: "Đại học Y dược",
    address: "215 Hồng Bàng, Phường 11, Quận 5, TP.HCM",
    phone: "028 3855 4269",
    city: "TP. Hồ Chí Minh",
    specialties: ["Đa khoa", "Nhi khoa", "Sản phụ khoa", "Tim mạch"],
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCUrKIchHET4uBOkMK-_TqjABuX2hF4gB7zNPvKyinkoTGMzAaRw8Vl81rJ-v7gpgvm11Uj1OKOuLEpr9l1L8IfbLVgXw84xXBOZGcf0YbEj-15TZ3qBZ5WWTt8_XGXwuJEMo-cy6Fd45u0WUm8NBO7j6aTkt_euh3RrZS_nDLwpxUrRtfsBUKMb3jrXd1SE1drNhvdQHc6xOubj6A1rYRIxpmJkzuR7dXDXtUp63nBsKc8xHRGtZc7tVsa7PXUUPTAXWU4jO1R",
  },
  {
    id: "clinic-5",
    title: "Viện Tim TP. Hồ Chí Minh",
    rating: 4.5,
    type: "Tim mạch",
    address: "04 Dương Quang Trung, Phường 12, Quận 10, TP.HCM",
    phone: "028 3865 1586",
    city: "TP. Hồ Chí Minh",
    specialties: ["Tim mạch"],
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBcwhlOdW-KutBzF-mkmG2M2q2iSq2ZPYrnv0MdvYR-A3VD4zEpKLhwZ_i_wTm4DwHBVes99A3gfkV5gDmwiJoHjv0V2zOvTHw_R2IAcVpgCcfBO-KCw7rfGKozvYTy2B95OhtRnQcJuR4X4f6zMD4lTEJHNLCW8rIp_PuxHeRKq6JxM5cLx5-bFFnajO0yD1_-lY52R5yavvaFczwnnDNXEGSRRCJqZNymEz6X9I2hJf8XhvY2J4LCOiJscCdg7z5NH34y05nl",
  },
  {
    id: "clinic-6",
    title: "Bệnh viện Ung bướu TP.HCM",
    rating: 4.8,
    type: "Chuyên khoa Ung bướu",
    address: "47 Nguyễn Huy Lượng, Phường 14, Bình Thạnh, TP.HCM",
    phone: "028 3843 3021",
    city: "TP. Hồ Chí Minh",
    specialties: ["Ung bướu"],
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDRSScTJf46f5BIwjbyV1sQpbtQKNyLgYsUSR97vtVH-s8GRKxxOwxoSFtGHQRSjCFsh73TfeuUXrBGzWJXCOtI6cmeSjTUow0_P0PqJoUG4IWufk1ZfNuBY861r0z264XYeX7xhAVEthnA7YeBLm4GbitfMAdhQe1_WnLh7u3TcXd8QOktz7EsxIFEGIqUSCS_s-VbD6VUDuA9ps66KYQJK_coKz0kQntRMQjKjnAwavDl2ACxCRfyoUi-yCAezW2H22Z3l7DV",
  },
];

const SPECIALTIES_LIST = ["Đa khoa", "Nhi khoa", "Tim mạch", "Sản phụ khoa", "Ung bướu"];

const ClinicsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("Tất cả thành phố");
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState("Đánh giá cao nhất");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const handleSpecialtyChange = (spec: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(spec) ? prev.filter((item) => item !== spec) : [...prev, spec]
    );
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCity("Tất cả thành phố");
    setSelectedSpecialties([]);
    setMinRating(0);
  };

  const filteredClinics = CLINICS.filter((c) => {
    const matchSearch =
      !searchQuery ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCity =
      selectedCity === "Tất cả thành phố" || c.city === selectedCity;

    const matchSpecialty =
      selectedSpecialties.length === 0 ||
      c.specialties.some((s) => selectedSpecialties.includes(s));

    const matchRating = c.rating >= minRating;

    return matchSearch && matchCity && matchSpecialty && matchRating;
  }).sort((a, b) => {
    if (sortBy === "Đánh giá cao nhất") {
      return b.rating - a.rating;
    }
    if (sortBy === "Tên A-Z") {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  return (
    <div className="bg-neutral-50 text-on-surface font-body-md min-h-screen">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Nút bật/tắt bộ lọc trên mobile */}
        <div className="lg:hidden w-full">
          <button
            type="button"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="w-full flex items-center justify-between p-3.5 bg-white border border-neutral-200 rounded-xl text-sm font-semibold text-charcoal-900 shadow-sm transition hover:border-emerald-600 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
              <span>Bộ lọc tìm kiếm cơ sở</span>
            </span>
            <span className="text-xs text-emerald-700 font-bold">
              {showMobileFilters ? "Thu gọn ▲" : "Mở bộ lọc ▼"}
            </span>
          </button>
        </div>

        {/* Sidebar Filter */}
        <aside className={`w-full lg:w-72 shrink-0 ${showMobileFilters ? "block" : "hidden lg:block"}`}>
          <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-soft space-y-6 sticky top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-charcoal-900">Bộ lọc tìm kiếm</h2>
              <button onClick={handleResetFilters} className="text-brand font-bold text-xs hover:underline">
                Đặt lại
              </button>
            </div>

            {/* Keyword Search */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Từ khóa</label>
              <div className="flex items-center bg-neutral-50 px-3 py-2.5 rounded-lg border border-neutral-200">
                <Search className="w-4 h-4 text-neutral-400 mr-2 shrink-0" />
                <input
                  type="text"
                  className="bg-transparent border-none p-0 focus:ring-0 text-sm text-charcoal-800 outline-none w-full"
                  placeholder="Tên bệnh viện, địa chỉ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Location Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Khu vực</label>
              <select
                className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand outline-none text-sm text-charcoal-800 appearance-none cursor-pointer"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="Tất cả thành phố">Tất cả khu vực</option>
                <option value="Hà Nội">Hà Nội</option>
                <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
              </select>
            </div>

            {/* Specialty Filter */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Chuyên khoa</label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {SPECIALTIES_LIST.map((spec) => (
                  <label key={spec} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      className="w-5 h-5 rounded border-neutral-300 text-brand focus:ring-brand"
                      type="checkbox"
                      checked={selectedSpecialties.includes(spec)}
                      onChange={() => handleSpecialtyChange(spec)}
                    />
                    <span className={`text-sm transition-colors ${selectedSpecialties.includes(spec) ? "text-brand font-bold" : "text-neutral-600 group-hover:text-brand"}`}>
                      {spec}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Rating Filter */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Đánh giá khách hàng</label>
              <div className="space-y-2">
                {[4.8, 4.5, 4.0].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setMinRating(minRating === rating ? 0 : rating)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left border text-xs font-bold transition-all ${
                      minRating === rating
                        ? "bg-brand/10 border-brand text-brand"
                        : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${star <= Math.floor(rating) ? "fill-amber-400 text-amber-500" : "text-neutral-200"}`}
                        />
                      ))}
                    </div>
                    <span>{rating} trở lên</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-charcoal-900">Danh bạ Bệnh viện & Cơ sở Y tế</h2>
              <p className="text-neutral-500 text-sm mt-1">
                Tìm thấy <span className="font-bold text-charcoal-900">{filteredClinics.length}</span> cơ sở đạt tiêu chuẩn chất lượng.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs text-neutral-400">Sắp xếp theo:</span>
              <select
                className="bg-transparent border-none font-bold text-brand focus:ring-0 cursor-pointer text-sm outline-none"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option>Đánh giá cao nhất</option>
                <option>Tên A-Z</option>
              </select>
            </div>
          </div>

          {/* Hospital Grid */}
          <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2">
            {filteredClinics.map((clinic) => (
              <article
                key={clinic.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all duration-300 hover:border-brand hover:shadow-soft-lg"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    alt={clinic.title}
                    src={clinic.img}
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span className="font-bold text-xs text-charcoal-800">{clinic.rating}</span>
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <span className="bg-brand text-white text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg">
                      {clinic.type}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-grow flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-charcoal-900 group-hover:text-brand transition-colors">
                      {clinic.title}
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2.5 text-neutral-500">
                        <MapPin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-700" />
                        <p className="min-w-0 text-xs leading-relaxed">{clinic.address}</p>
                      </div>
                      <div className="flex items-center gap-2.5 text-neutral-500">
                        <Phone className="h-[18px] w-[18px] shrink-0 text-emerald-700" />
                        <p className="text-xs">{clinic.phone}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
                    <div className="flex min-w-0 flex-wrap gap-1.5">
                      {clinic.specialties.slice(0, 3).map((spec) => (
                        <span key={spec} className="text-[9px] font-bold px-2 py-0.5 bg-neutral-100 text-neutral-500 rounded">
                          {spec}
                        </span>
                      ))}
                    </div>
                    <Link href={`/dat-lich?clinic=${clinic.id}`} className="text-brand font-bold text-xs flex items-center gap-1 hover:underline">
                      Đặt lịch tại đây
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default ClinicsPage;
