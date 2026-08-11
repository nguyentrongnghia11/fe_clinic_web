"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";

const Home = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useDirectoryStore((state) => state.setSelectedBranchId);
  const setDoctorSearch = useDirectoryStore((state) => state.setDoctorSearch);
  const { data: homepage, isLoading: loadingHomepage } = useHomepageQuery(selectedBranchId);
  useEffect(() => { if (!selectedBranchId && homepage?.selectedBranch?.id) setSelectedBranchId(homepage.selectedBranch.id) }, [homepage?.selectedBranch?.id, selectedBranchId, setSelectedBranchId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (selectedBranchId || homepage?.selectedBranch?.id) params.set("branchId", selectedBranchId || homepage?.selectedBranch?.id || '');
    setDoctorSearch(searchQuery);
    router.push(`/bac-si?${params.toString()}`);
  };

  return (
    <div className="bg-background text-on-background font-body-md overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative w-full min-h-[600px] flex items-center overflow-hidden py-12">
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAHxvrS7DbB5cslGY2ar1ILs0nhhc2r31fIbupCuEiRO4fBH9lZypdYurJyvp3SxltjxqSRUORt8rp_SZioeeWi6n3WGTZQHpPGxHKEFK34Jk6w99_hQNe6lj0BvGlOlp7pZU7VqawLZ7nfroYEuggYWs4PlhkIysCTq9gSVAcC977M3p1DpjvXMVxlQGuFuwXp_6uul3kj_aADXhaTK60rQUmFP-U7euKQHEzf9lv75TrL_TdF_2--qZFaTQW0hfsL7Kz-WEF3')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-cream-100 via-cream-100/90 to-transparent" />
        </div>
        <div className="relative z-10 container-luxury w-full grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="inline-flex items-center px-3 py-1 bg-brand/10 text-brand border border-brand/20 rounded-full">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-[11px] font-bold tracking-wider uppercase">HỆ THỐNG Y TẾ ĐẠT CHUẨN QUỐC TẾ</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.025em] text-charcoal-900 leading-[1.16]">
              Chăm sóc sức khỏe tận tâm, kết nối chuyên gia đầu ngành.
            </h1>
            <p className="text-lg text-neutral-600 max-w-xl">
              MediLink giúp bạn tiếp cận dễ dàng với đội ngũ bác sĩ giỏi nhất, trang thiết bị hiện đại và dịch vụ y tế chuẩn 5 sao ngay tại Việt Nam.
            </p>
            <form onSubmit={handleSearchSubmit} className="glass-panel p-4 rounded-2xl shadow-luxury border border-white/50 max-w-2xl flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-white rounded-xl border border-neutral-200">
                <svg className="w-5 h-5 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <div className="flex flex-col w-full">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase">Bác Sĩ</span>
                  <input
                    className="bg-transparent border-none p-0 focus:ring-0 text-sm text-charcoal-800 w-full outline-none"
                    placeholder="Tìm tên hoặc chuyên khoa..."
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-white rounded-xl border border-neutral-200">
                <svg className="w-5 h-5 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div className="flex flex-col w-full">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase">Vị Trí</span>
                  <select
                    className="bg-transparent border-none p-0 focus:ring-0 text-sm text-charcoal-800 w-full outline-none appearance-none cursor-pointer"
                    value={selectedBranchId || homepage?.selectedBranch?.id || ''}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                  >
                    {loadingHomepage && <option value="">Đang tải cơ sở...</option>}
                    {homepage?.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="bg-brand text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 hover:shadow-lg transition-all flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Tìm Kiếm
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Specialties from public homepage API */}
      <section className="bg-sky-50/70 py-16">
        <div className="container-luxury">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div className="space-y-2">
            <span className="text-brand font-bold tracking-widest text-xs uppercase">Danh mục khám bệnh</span>
            <h2 className="text-3xl font-black uppercase text-charcoal-900">Chuyên khoa</h2>
          </div>
          <Link href="/bac-si" className="text-brand font-bold flex items-center gap-2 hover:underline">
            Xem tất cả chuyên khoa
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {(homepage?.departments.flatMap((department) => department.specialties.map((specialty) => ({ ...specialty, departmentId: department.id }))) ?? []).map((service) => (
            <Link
              href={`/bac-si?departmentId=${service.departmentId}&specialtyId=${service.id}${selectedBranchId ? `&branchId=${selectedBranchId}` : ''}`}
              key={service.id}
              className="group flex min-h-40 flex-col items-center justify-center rounded-2xl border border-sky-100 bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-sky-400 hover:shadow-luxury"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50 text-sky-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-sm font-bold text-charcoal-900 group-hover:text-sky-600">{service.name}</h3>
            </Link>
          ))}
        </div>
        </div>
      </section>

      {/* Health packages from public homepage API */}
      <section className="bg-white py-16">
        <div className="container-luxury">
          <div className="mb-10 text-center"><p className="text-xs font-bold uppercase tracking-widest text-brand">Sức khỏe · Xét nghiệm · Tầm soát</p><h2 className="mt-2 text-3xl font-black uppercase text-charcoal-900">Chăm sóc sức khỏe toàn diện</h2></div>
          {loadingHomepage ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((item) => <div key={item} className="h-80 animate-pulse rounded-2xl bg-neutral-100" />)}</div> : homepage?.healthPackages.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{homepage.healthPackages.map((pkg, index) => <article key={pkg.id} className="flex min-h-80 flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-luxury"><div className={`grid h-32 place-items-center bg-gradient-to-br ${index % 2 ? 'from-cyan-50 to-sky-100' : 'from-emerald-50 to-cyan-100'}`}><span className="grid h-16 w-16 place-items-center rounded-full bg-white/80 text-3xl text-sky-500">✚</span></div><div className="flex flex-1 flex-col p-5"><h3 className="font-bold text-charcoal-900">{pkg.name}</h3><p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-500">{pkg.description || pkg.items.slice(0, 3).map((item) => item.medicalService.name).join(' · ')}</p><p className="mt-4 text-lg font-black text-amber-500">{Number(pkg.price).toLocaleString('vi-VN')}đ</p><Link href={`/dat-lich?type=health-package&branchId=${pkg.branchId}&packageId=${pkg.id}`} className="mt-auto block rounded-lg bg-sky-500 px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-sky-600">Đặt khám ngay</Link></div></article>)}</div> : <p className="rounded-2xl border border-dashed p-10 text-center text-sm text-neutral-500">Cơ sở chưa cấu hình gói khám sức khỏe.</p>}
        </div>
      </section>

      {/* Online consultation doctors from public homepage API */}
      <section className="bg-sky-50/70 py-16">
        <div className="container-luxury">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-sky-600">Tư vấn trực tuyến</p><h2 className="mt-2 text-3xl font-black uppercase text-charcoal-900">Bác sĩ tư vấn khám bệnh qua video</h2></div><Link href="/bac-si" className="font-bold text-sky-600 hover:underline">Xem tất cả bác sĩ →</Link></div>
          {loadingHomepage ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map((item) => <div key={item} className="h-80 animate-pulse rounded-2xl bg-white" />)}</div> : homepage?.featuredDoctors.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{homepage.featuredDoctors.map((doctor) => { const specialty = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty; return <article key={doctor.id} className="flex min-h-80 flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-soft"><div className="grid h-36 place-items-center bg-white"><span className="grid h-24 w-24 place-items-center rounded-full bg-sky-50 text-3xl font-black text-sky-600">{doctor.fullName.trim().split(/\s+/).at(-1)?.charAt(0)}</span></div><div className="border-y border-sky-100 bg-sky-50 px-4 py-2 text-xs"><span className="text-amber-500">★ {doctor.ratingAverage.toFixed(1)}</span><span className="float-right text-neutral-500">{doctor.experienceYears} năm KN</span></div><div className="flex flex-1 flex-col p-4"><h3 className="font-bold text-charcoal-900">{doctor.academicRank ? `${doctor.academicRank} ` : 'BS. '}{doctor.fullName}</h3><p className="mt-2 text-sm text-sky-700">{specialty?.name ?? doctor.department?.name ?? 'Đa khoa'}</p><p className="mt-2 text-sm text-neutral-500">{Number(doctor.consultationFee).toLocaleString('vi-VN')}đ</p><Link href={`/dat-lich?type=online-consultation&doctor=${doctor.id}${selectedBranchId ? `&branchId=${selectedBranchId}` : ''}`} className="mt-auto block rounded-lg bg-sky-500 px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-sky-600">Tư vấn ngay</Link></div></article> })}</div> : <p className="rounded-2xl border border-dashed bg-white p-10 text-center text-sm text-neutral-500">Cơ sở chưa có bác sĩ tư vấn.</p>}
        </div>
      </section>

      {/* Booking methods moved up and presented as supporting services */}
      <section className="bg-white py-16">
        <div className="container-luxury"><div className="mb-10 text-center"><p className="text-xs font-bold uppercase tracking-widest text-brand">Tiện ích đặt khám</p><h2 className="mt-2 text-3xl font-black uppercase text-charcoal-900">Các dịch vụ hỗ trợ</h2><p className="mx-auto mt-3 max-w-2xl text-sm text-neutral-500">Dịch vụ đang được cơ sở cấu hình và nhận đăng ký trực tuyến.</p></div>
          {loadingHomepage ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((item) => <div key={item} className="h-72 animate-pulse rounded-3xl bg-neutral-100" />)}</div> : homepage?.bookingMethods.length ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{homepage.bookingMethods.map((method, index) => <Link href={method.route || '/dat-lich'} key={method.id} className={`relative flex min-h-72 flex-col rounded-3xl border p-8 transition hover:-translate-y-1 hover:shadow-luxury ${index === 0 ? 'border-brand/40 bg-emerald-50/40' : 'border-neutral-200 bg-white'}`}>{index === 0 && <span className="absolute right-0 top-0 rounded-bl-xl rounded-tr-3xl bg-brand px-4 py-1.5 text-[10px] font-bold uppercase text-white">Phổ biến</span>}<span className="grid h-16 w-16 place-items-center rounded-full bg-brand/10 text-3xl text-brand">✓</span><h3 className="mt-7 text-2xl font-bold text-charcoal-900">{method.displayName}</h3><p className="mt-3 text-sm leading-6 text-neutral-500">{method.description || 'Dịch vụ hỗ trợ đang được áp dụng tại cơ sở.'}</p><span className="mt-auto pt-5 text-sm font-bold text-brand">Sử dụng dịch vụ →</span></Link>)}</div> : <p className="rounded-2xl border border-dashed p-10 text-center text-sm text-neutral-500">Cơ sở chưa bật dịch vụ hỗ trợ.</p>}
        </div>
      </section>

      {/* Featured Healthcare Facilities */}
      <section className="py-20 bg-neutral-50">
        <div className="container-luxury">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div className="space-y-2">
              <span className="text-brand font-bold tracking-widest text-xs uppercase">Mạng lưới tin cậy</span>
              <h2 className="text-3xl font-black text-charcoal-900">Cơ sở y tế nổi bật</h2>
            </div>
            <Link href="/phong-kham" className="border border-brand text-brand px-6 py-2.5 rounded-xl font-bold hover:bg-brand hover:text-white transition-all">
              Xem danh sách cơ sở
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {(homepage?.branches.length ? homepage.branches.map((branch) => ({
              title: branch.name,
              spec: branch.phoneNumber || 'Cơ sở khám chữa bệnh MediLink',
              addr: branch.address || 'Đang cập nhật địa chỉ',
              img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAwSRuEHmP5_7dxESsC5DcruO9oJzoq7lyJfp7VMb4Jwq5GJiZmUKH6TcI_dgX-SDxZxZIWwBQXJs3da-8lDDetDcLkwMT_5CPFl7YbffwzoZiMXAtPSyKygxa0v8xAw0cAc5MmQZORzD-oeozviEnNTgo_jItKOgdJqyFjlCdgidGV9TW-DLiOhcGGJazaiU3UXMbdbYG2Ex4BLtlQln4MrsVbqXjiUGwjFfQFHun1k6hHJmcoF7BF4A6RoAeXfh0ho0UwjPir',
              tag: branch.code,
              rating: 'MediLink',
            })) : [
              {
                title: "Trung tâm Y khoa MedLink Q.1",
                spec: "Sản-Nhi, Nội tổng quát, Răng hàm mặt.",
                addr: "85 Cách Mạng Tháng 8, Quận 1, TP.HCM",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAwSRuEHmP5_7dxESsC5DcruO9oJzoq7lyJfp7VMb4Jwq5GJiZmUKH6TcI_dgX-SDxZxZIWwBQXJs3da-8lDDetDcLkwMT_5CPFl7YbffwzoZiMXAtPSyKygxa0v8xAw0cAc5MmQZORzD-oeozviEnNTgo_jItKOgdJqyFjlCdgidGV9TW-DLiOhcGGJazaiU3UXMbdbYG2Ex4BLtlQln4MrsVbqXjiUGwjFfQFHun1k6hHJmcoF7BF4A6RoAeXfh0ho0UwjPir",
                tag: "TIÊU CHUẨN JCI",
                rating: "4.9",
              },
              {
                title: "Phòng khám Đa khoa Quốc tế Cầu Giấy",
                spec: "Cơ xương khớp, Thần kinh, Tim mạch.",
                addr: "120 Xuân Thủy, Cầu Giấy, Hà Nội",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBbTGRMM7tnfHHE8hX6c4pXRqkPSgP2Y_lMaja8jX1BM6vNGWk1yboX7BxPlX4UhlRQhXsZjd7Bqm28eE8BPS5JHx-02VNZKxmvwppG9a7INO_v7HHJpdJH0Sd519nqm_Tnrxhgd-PfhULgDZLPgPgk3e4JGimJXwmqrFZRgR7Rm7umQSoTgfOXCqartz8TH_CSl4gKZ5pA_uLsjEK5G84Y5xqwecqkmQ7JlXSf3CIsVFdB5ajfJcVWyDbMc0mVhEc4vRFAYNcC",
                tag: "CÔNG NGHỆ CAO",
                rating: "4.8",
              },
              {
                title: "Trung tâm Xét nghiệm Di truyền Đà Nẵng",
                spec: "Sàng lọc dị tật, ADN huyết thống.",
                addr: "15 Lê Lợi, Quận Hải Châu, Đà Nẵng",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBP_8GToL8EqfWjZrJRJcPrw1XhCgBSiYOBpX45zo0MELwM7S_5wZnTx0n4sDtaaS3R-jCSqY3xs7YZfVP3kK4mg808AeTXU3o2yclw-4jydco4ihwEMOyxIO34WI9pQy_PlMy_yTfP_ASm3ElEkSxcfoKuYMw4HpfYE0TxwHfuSoOtW5Ad68bsDnM7m2z2aIi2N5F5f9BE9LAPOCnSaS-_GxOoCz0l7QjPMr2f-NlNqSLPEkI7Zw3iyfZsgl9OkgPecoY_nWF1",
                tag: "XÈT NGHIỆM NHANH",
                rating: "5.0",
              },
            ]).map((facility, index) => (
              <div key={index} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden group hover:shadow-soft-lg transition-all duration-300">
                <div className="h-48 overflow-hidden relative">
                  <img
                    alt={facility.title}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                    src={facility.img}
                  />
                  <span className="absolute top-4 left-4 bg-brand text-white text-[10px] px-3 py-1 font-bold rounded-lg shadow-md uppercase tracking-wider">
                    {facility.tag}
                  </span>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400 text-xs font-semibold">CƠ SỞ Y TẾ</span>
                    <div className="flex items-center gap-1 text-amber-500">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-sm font-bold text-charcoal-800">{facility.rating}</span>
                    </div>
                  </div>
                  <h4 className="font-bold text-lg text-charcoal-900 leading-tight group-hover:text-brand transition-colors">
                    {facility.title}
                  </h4>
                  <p className="text-neutral-500 text-sm">{facility.spec}</p>
                  <div className="flex items-center gap-2 text-neutral-500 text-sm pt-2 border-t border-neutral-100">
                    <svg className="w-4 h-4 text-brand shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="truncate">{facility.addr}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {!!homepage?.featuredDoctors.length && <section className="bg-white py-20"><div className="container-luxury"><div className="mb-10 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-brand">Chuyên gia MediLink</p><h2 className="mt-2 text-3xl font-black text-charcoal-900">Đội ngũ bác sĩ nổi bật</h2></div><Link href="/bac-si" className="font-bold text-brand hover:underline">Xem tất cả bác sĩ</Link></div><div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{homepage.featuredDoctors.map((doctor) => { const specialty = doctor.specialties.find((item) => item.isPrimary)?.specialty ?? doctor.specialties[0]?.specialty; return <article key={doctor.id} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-soft"><div className="flex items-center gap-4"><div className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-xl font-black text-brand">{doctor.fullName.trim().split(/\s+/).at(-1)?.charAt(0)}</div><div><p className="text-xs font-bold uppercase text-brand">{specialty?.name ?? doctor.department?.name ?? 'Đa khoa'}</p><h3 className="mt-1 font-bold text-charcoal-900">{doctor.academicRank ? `${doctor.academicRank} ` : 'BS. '}{doctor.fullName}</h3><p className="mt-1 text-xs text-amber-500">★ {doctor.ratingAverage.toFixed(1)} · {doctor.experienceYears} năm kinh nghiệm</p></div></div><p className="mt-4 line-clamp-2 text-sm leading-6 text-neutral-500">{doctor.biography || 'Bác sĩ tận tâm trong thăm khám và điều trị.'}</p><Link href={`/dat-lich?doctor=${doctor.id}${selectedBranchId ? `&branchId=${selectedBranchId}` : ''}`} className="mt-5 inline-flex rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white">Đặt lịch ngay</Link></article> })}</div></div></section>}

      {/* Comprehensive Healthcare */}
      <section className="hidden py-24 bg-white">
        <div className="container-luxury">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-brand font-bold tracking-widest text-xs uppercase">Đặt lịch thuận tiện</span>
            <h2 className="text-3xl sm:text-4xl font-black text-charcoal-900">Hình thức đặt khám tại cơ sở</h2>
            <p className="text-neutral-500 text-base max-w-xl mx-auto">
              Các hình thức dưới đây được cơ sở trực tiếp cấu hình và đang nhận đăng ký trên hệ thống.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {(homepage?.bookingMethods ?? []).map((item, index) => ({
              title: item.displayName,
              desc: item.description || 'Hình thức đặt khám đang được áp dụng tại cơ sở.',
              icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
              points: [`Áp dụng tại ${homepage?.selectedBranch?.name || 'MediLink'}`, 'Đăng ký trực tuyến trên website'],
              featured: index === 0,
            })).map((pkg, index) => (
              <div
                key={index}
                className={`p-8 rounded-3xl border border-neutral-200 space-y-6 relative overflow-hidden transition-all duration-300 hover:shadow-luxury ${
                  pkg.featured ? "bg-neutral-50 shadow-md border-brand/35" : "bg-white"
                }`}
              >
                {pkg.featured && (
                  <div className="absolute top-0 right-0 bg-brand text-white text-[10px] px-4 py-1.5 font-bold uppercase tracking-wider rounded-bl-xl shadow-sm">
                    Phổ biến
                  </div>
                )}
                <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={pkg.icon} />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-charcoal-900">{pkg.title}</h3>
                <p className="text-neutral-500 text-sm leading-relaxed">{pkg.desc}</p>
                <ul className="space-y-3 pt-4 border-t border-neutral-100">
                  {pkg.points.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-center gap-2 text-sm text-neutral-600">
                      <svg className="w-4 h-4 text-brand shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Consultation */}
      <section className="hidden py-20 bg-neutral-50">
        <div className="container-luxury">
          <div className="bg-brand rounded-3xl overflow-hidden relative shadow-2xl">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -top-24 -left-24 w-96 h-96 bg-white rounded-full blur-3xl" />
              <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white rounded-full blur-3xl" />
            </div>
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 items-center">
              <div className="p-8 lg:p-20 space-y-8 text-white">
                <div className="inline-flex items-center px-4 py-1.5 bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-wider">
                  <span className="relative flex h-3.5 w-3.5 mr-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-teal-400" />
                  </span>
                  TRỰC TUYẾN 24/7
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black leading-tight">
                  Bác sĩ TƯ VẤN khám bệnh qua video
                </h2>
                <p className="text-white/80 text-lg">
                  Không cần di chuyển, không chờ đợi. Kết nối ngay với bác sĩ chuyên khoa qua cuộc gọi video chất lượng cao để nhận tư vấn và đơn thuốc điện tử.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Link
                    href="/dat-lich"
                    className="bg-white text-brand px-8 py-4 rounded-xl font-bold text-base hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-md"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Đặt lịch Video ngay
                  </Link>
                </div>
              </div>
              <div className="relative h-full min-h-[400px] flex items-center justify-center p-12">
                <div className="relative w-full max-w-md aspect-video bg-neutral-100 rounded-2xl shadow-inner border-4 border-white/20 flex items-center justify-center overflow-hidden">
                  <img
                    alt="Doctor on video call"
                    className="absolute inset-0 w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAyBUOpr1LN4UdueyT1bCZ1gKwGsvmEOKfNQPezJPpiAimtboyK-oSN8sHy9Ss53PvDrTMX1jCx1Lkv-K4txO0nLRxfZMOXtvX-5V96g3yW3GSmtFX_oeOJRcaorM1FwZofLZC5_-nuDRUIivCH4IopgpKN_DGSfdAQfMdwP9j14JKJ3LXwzmgTLeijwryvqJSFgoTisIiJ2Q9l_GO6E6JyRJJjzZA15JiTeaEjtccZ1RLa5qiklDcDygtJXq0cmyMsgtyuFh3Z"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute top-4 left-4 bg-black/50 text-white text-[10px] px-2 py-1 rounded">
                    Dr. Minh Tran • 10:24
                  </div>
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white cursor-pointer hover:bg-white/30">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center text-white cursor-pointer hover:bg-red-700">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
                      </svg>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white cursor-pointer hover:bg-white/30">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Checkup Packages */}
      <section id="packages" className="hidden py-24 bg-white">
        <div className="container-luxury">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-brand font-bold tracking-widest text-xs uppercase">Gói khám sức khỏe tiêu biểu</span>
            <h2 className="text-3xl sm:text-4xl font-black text-charcoal-900">Lựa chọn giải pháp chăm sóc sức khỏe chủ động</h2>
          </div>
          {loadingHomepage ? <div className="grid grid-cols-1 gap-8 md:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="h-[460px] animate-pulse rounded-2xl bg-neutral-100" />)}</div> : homepage?.healthPackages.length ? <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {homepage.healthPackages.map((pkg, index) => (
              <div key={pkg.id} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden flex flex-col hover:shadow-luxury transition-all duration-300 group">
                <div className={`grid h-56 place-items-center bg-gradient-to-br ${index % 3 === 0 ? 'from-emerald-50 to-teal-100' : index % 3 === 1 ? 'from-cyan-50 to-emerald-100' : 'from-slate-50 to-teal-100'}`}>
                  <div className="grid h-24 w-24 place-items-center rounded-full border border-white/80 bg-white/60 text-4xl text-brand shadow-sm">✚</div>
                </div>
                <div className="p-8 flex-1 flex flex-col space-y-6">
                  <h3 className="text-2xl font-bold text-charcoal-900 group-hover:text-brand transition-colors">
                    {pkg.name}
                  </h3>
                  <p className="text-brand font-black text-2xl">{Number(pkg.price).toLocaleString('vi-VN')}đ</p>
                  <ul className="space-y-3 flex-1">
                    {pkg.items.slice(0, 5).map(({ medicalService }) => (
                      <li key={medicalService.id} className="flex items-start gap-2 text-sm text-neutral-500">
                        <svg className="w-4 h-4 text-brand shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span>{medicalService.name}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/dat-lich?type=health-package&branchId=${pkg.branchId}&packageId=${pkg.id}`} className="w-full text-center bg-brand text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md">
                    Đăng ký khám ngay
                  </Link>
                </div>
              </div>
            ))}
          </div> : <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center text-sm text-neutral-500">Cơ sở này chưa có gói khám sức khỏe đang áp dụng.</div>}
        </div>
      </section>

      {/* Partner Hospitals */}
      <section className="py-20 bg-neutral-50">
        <div className="container-luxury">
          <div className="mb-12">
            <h2 className="text-3xl font-black text-charcoal-900">Cơ sở thuộc hệ thống MediLink</h2>
            <p className="text-neutral-500 mt-2">Thông tin cơ sở đang hoạt động được cập nhật trực tiếp từ hệ thống.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {(homepage?.branches ?? []).map((branch) => ({ title: branch.name, loc: branch.address || 'Đang cập nhật địa chỉ', tag: branch.code, spec: branch.phoneNumber || 'Cơ sở khám chữa bệnh MediLink', id: branch.id })).map((hosp) => (
              <div key={hosp.id} className="bg-white rounded-2xl overflow-hidden border border-neutral-200 hover:shadow-soft-lg transition-transform hover:-translate-y-0.5 duration-300">
                <div className="grid h-56 place-items-center bg-gradient-to-br from-emerald-50 to-teal-100"><span className="grid h-24 w-24 place-items-center rounded-full bg-white/70 text-4xl text-brand shadow-sm">✚</span></div>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-lg text-brand">{hosp.title}</h4>
                      <p className="text-xs text-neutral-400 flex items-center gap-1 mt-1">
                        <svg className="w-3.5 h-3.5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {hosp.loc}
                      </p>
                    </div>
                    <span className="bg-brand/10 text-brand text-[9px] px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                      {hosp.tag}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-neutral-100 pt-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-neutral-400">Chuyên khoa nổi bật</span>
                      <p className="text-sm font-semibold text-charcoal-800">{hosp.spec}</p>
                    </div>
                    <Link href={`/dat-lich?branchId=${hosp.id}`} className="bg-neutral-100 hover:bg-brand hover:text-white text-neutral-600 transition-colors p-2 rounded-xl">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-brand text-white">
        <div className="container-luxury grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">{homepage?.stats.doctorCount ?? 0}</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Bác Sĩ Chuyên Khoa</span>
          </div>
          <div className="space-y-1">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">{homepage?.stats.specialtyCount ?? 0}</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Chuyên Khoa</span>
          </div>
          <div className="space-y-1">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">{homepage?.stats.branchCount ?? 0}</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Cơ Sở Hoạt Động</span>
          </div>
          <div className="space-y-1">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">{homepage?.stats.averageRating ? homepage.stats.averageRating.toFixed(1) : '0.0'}</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Đánh Giá Trung Bình</span>
          </div>
        </div>
      </section>

      {/* Medical News Section */}
      <section className="py-20 container-luxury">
        <div className="text-center mb-16 max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl font-black text-charcoal-900">Kiến Thức Y Khoa Mới Nhất</h2>
          <p className="text-neutral-500 text-sm">Cập nhật những thông tin y tế hữu ích từ các chuyên gia hàng đầu để bảo vệ sức khỏe gia đình bạn.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:h-[600px] h-auto">
          {/* Featured News Card */}
          <Link href="/tin-tuc" className="lg:col-span-7 relative group rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all cursor-pointer flex flex-col justify-end min-h-[400px]">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{
                backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAyBUOpr1LN4UdueyT1bCZ1gKwGsvmEOKfNQPezJPpiAimtboyK-oSN8sHy9Ss53PvDrTMX1jCx1Lkv-K4txO0nLRxfZMOXtvX-5V96g3yW3GSmtFX_oeOJRcaorM1FwZofLZC5_-nuDRUIivCH4IopgpKN_DGSfdAQfMdwP9j14JKJ3LXwzmgTLeijwryvqJSFgoTisIiJ2Q9l_GO6E6JyRJJjzZA15JiTeaEjtccZ1RLa5qiklDcDygtJXq0cmyMsgtyuFh3Z')",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="relative z-10 p-8 text-white space-y-4">
              <span className="bg-brand px-3 py-1 rounded-full text-[10px] font-bold uppercase inline-block tracking-wider">Tin Nổi Bật</span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight">Ứng dụng AI trong chẩn đoán ung thư sớm: Bước tiến mới tại Việt Nam</h3>
              <p className="text-sm opacity-90 max-w-lg">Các chuyên gia đang triển khai hệ thống phân tích hình ảnh AI giúp tăng tỉ lệ chẩn đoán chính xác lên đến 98%...</p>
              <div className="flex items-center gap-4 text-xs opacity-75">
                <span>12 Th05, 2024</span>
                <span>•</span>
                <span>2.450 lượt xem</span>
              </div>
            </div>
          </Link>
          {/* News List Side */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {[
              {
                cat: "Dinh Dưỡng",
                title: "Chế độ ăn Địa Trung Hải: Bí quyết cho trái tim khỏe mạnh",
                time: "2 giờ trước",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtEqaq1g7DoduDVU7d-uN6Mq8wnhW__5jGJS8JmOyHq8mwMYA6eFfyLEr4tmG7nQXcAh_uSdIPECBZPdg8zaYpnt6TUifWAQjzQrs3_lI7TgEKP6Sqc6LAM9tLltpiBKj6VH-o7boSHKlhU1OF082maonrSbLedLpz483_6e16Wixccp5WPr7y01--xddyXQiFvbqdIPSRVqWbNtLL6NT2v1q0TPF260CvbiN-NNmufkl96Eui8PQxY3pttPdycX8iKGjBmi6F",
              },
              {
                cat: "Sức Khỏe Tâm Thần",
                title: "5 Cách giảm căng thẳng công việc cho nhân viên văn phòng",
                time: "5 giờ trước",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDUfOn_VMRqtth4u2Jp03c3mvLxvxn5silMPgCjjpSkBVyq2_fBII7H3MH7qWJUIIv9KX7WUI5e_qwc6tGx83K2WHerLzNv0C7HbTEkcDHSBETmBGYkT2YTivYPIE5rMUIvO4lI0A4ZgMGZL3cWiR3wnt2LsUcgRlYra41nQGOzpF3HhuQVhnrcuo3XpOPcEPbN0gXIJhhvkhPTt2UxtklqgS1-FY7xWdShyScTNsrFKIP5tyxKnbKHWH7M5SoxDOQA6areYhfP",
              },
              {
                cat: "Y Học Hiện Đại",
                title: "Vắc-xin thế hệ mới và khả năng bảo vệ trọn đời",
                time: "1 ngày trước",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCIUteIjrMbEZtyr5t7mZYgJk8vWct9HYZYGKSzCH9eg9xqqp1tvvn_F0o322cedCAbLqSqGQOtWgd5QMQMm1418Y00avd9gqaKnVBlyAuT9lj3kfV2yx6i1v2LNx4S-fWHzgrjZ5m3Gu02PD-3Jfeaj3ULqYDoHrEDYBecJ8Z7bhE0Yn2-eRcZWb4upcuBvWsklcWcIKj6V7wtnnoMf_i0Ki1Y-HqpJvJ2SdD3p8aenckf1N8SOwuDKsfcRqv8O5H9HQzzdbUX",
              },
            ].map((news, index) => (
              <Link key={index} href="/tin-tuc" className="flex gap-4 p-4 bg-white rounded-2xl border border-neutral-200 hover:border-brand hover:shadow-soft-lg transition-all cursor-pointer group">
                <div
                  className="w-24 h-24 rounded-xl flex-none bg-cover bg-center overflow-hidden"
                  style={{ backgroundImage: `url('${news.img}')` }}
                />
                <div className="flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-brand text-[10px] font-bold uppercase tracking-wider">{news.cat}</span>
                    <h4 className="font-bold text-sm text-charcoal-800 group-hover:text-brand transition-colors line-clamp-2 leading-snug">
                      {news.title}
                    </h4>
                  </div>
                  <span className="text-xs text-neutral-400">{news.time}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Download App CTA Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-brand/5" />
          <div className="absolute -right-24 -top-24 w-96 h-96 bg-brand/10 rounded-full blur-3xl" />
          <div className="absolute -left-24 -bottom-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 container-luxury">
          <div className="bg-white rounded-3xl p-8 lg:p-16 shadow-2xl border border-neutral-200 flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="max-w-xl space-y-6">
              <h2 className="text-3xl sm:text-4xl font-black text-brand leading-tight">
                Bắt đầu hành trình chăm sóc sức khỏe ngay hôm nay.
              </h2>
              <p className="text-neutral-500 text-base">
                Tải ứng dụng MediLink để quản lý hồ sơ bệnh án, đặt lịch hẹn nhanh chóng và tư vấn trực tuyến với bác sĩ 24/7.
              </p>
              <div className="flex flex-wrap gap-4">
                <a href="#" className="bg-charcoal-900 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-3 hover:scale-105 transition-transform">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.22.67-2.94 1.5-.64.73-1.2 1.87-1.05 2.97 1.12.09 2.27-.57 3-1.41z" />
                  </svg>
                  <div className="text-left leading-tight">
                    <span className="text-[10px] block opacity-70 uppercase">Download on</span>
                    <span className="text-base font-bold">App Store</span>
                  </div>
                </a>
                <a href="#" className="bg-charcoal-900 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-3 hover:scale-105 transition-transform">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5.25 3.5a1.25 1.25 0 100 2.5 1.25 1.25 0 000-2.5zm.968 4.606a.75.75 0 011.062 0L9.56 10.38a.75.75 0 11-1.062 1.062L6.218 9.172a.75.75 0 010-1.062z" />
                    <path fillRule="evenodd" d="M4.822 2.038a.75.75 0 011.025.267L7.693 5.3a.75.75 0 11-1.292.76L4.555 3.063a.75.75 0 01.267-1.025zM12.923 8.358a.75.75 0 01.69 1.024L11.536 14.1a.75.75 0 11-1.381-.582l2.077-4.472a.75.75 0 01.691-.688zm.972-2.926a.75.75 0 10-1.382-.582l-2.076 4.472a.75.75 0 101.381.582l2.077-4.472z" clipRule="evenodd" />
                    <path d="M3.25 11.25a.75.75 0 01.75-.75h12a.75.75 0 010 1.5H4a.75.75 0 01-.75-.75z" />
                  </svg>
                  <div className="text-left leading-tight">
                    <span className="text-[10px] block opacity-70 uppercase">Get it on</span>
                    <span className="text-base font-bold">Google Play</span>
                  </div>
                </a>
              </div>
            </div>
            <div className="relative w-64 h-64 shrink-0 flex items-center justify-center">
              <div className="absolute inset-0 bg-brand/10 rounded-full animate-pulse" />
              <svg className="w-32 h-32 text-brand relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
