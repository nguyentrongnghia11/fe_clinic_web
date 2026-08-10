"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const Home = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("Hồ Chí Minh");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    params.set("province", selectedLocation);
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
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                  >
                    <option value="TP. Hồ Chí Minh">Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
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

      {/* Services Section */}
      <section className="py-20 container-luxury">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div className="space-y-2">
            <span className="text-brand font-bold tracking-widest text-xs uppercase">Dịch vụ của chúng tôi</span>
            <h2 className="text-3xl font-black text-charcoal-900">Chăm sóc chuyên sâu cho mọi nhu cầu</h2>
          </div>
          <Link href="/bac-si" className="text-brand font-bold flex items-center gap-2 hover:underline">
            Xem tất cả chuyên khoa
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              title: "Tim Mạch",
              desc: "Chẩn đoán và điều trị các bệnh lý tim mạch bằng công nghệ can thiệp tiên tiến nhất.",
              color: "bg-red-50 text-red-600",
              icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
            },
            {
              title: "Nhi Khoa",
              desc: "Môi trường thân thiện và các bác sĩ tâm lý, chăm sóc toàn diện cho sự phát triển của bé.",
              color: "bg-teal-50 text-teal-600",
              icon: "M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
            },
            {
              title: "Thần Kinh",
              desc: "Điều trị chuyên sâu các bệnh lý về não bộ, cột sống và hệ thần kinh ngoại biên.",
              color: "bg-blue-50 text-blue-600",
              icon: "M9.663 17h4.673M12 3v1m6.364 .364l-.707.707M21 12h-1M4 12H3m.337-6.364l.707.707M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
            },
            {
              title: "Tổng Quát",
              desc: "Khám định kỳ và tư vấn sức khỏe chủ động để duy trì lối sống lành mạnh mỗi ngày.",
              color: "bg-emerald-50 text-brand",
              icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
            },
          ].map((service, index) => (
            <div
              key={index}
              className="group bg-white p-8 rounded-2xl border border-neutral-200 hover:border-brand transition-all duration-300 hover:shadow-luxury hover:-translate-y-1"
            >
              <div className={`w-14 h-14 ${service.color} rounded-xl flex items-center justify-center mb-6`}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={service.icon} />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-charcoal-900 mb-3">{service.title}</h3>
              <p className="text-neutral-500 text-sm leading-relaxed mb-6">{service.desc}</p>
              <div className="h-1 w-12 bg-neutral-200 group-hover:w-full group-hover:bg-brand transition-all duration-500" />
            </div>
          ))}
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
            {[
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
            ].map((facility, index) => (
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

      {/* Comprehensive Healthcare */}
      <section className="py-24 bg-white">
        <div className="container-luxury">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-brand font-bold tracking-widest text-xs uppercase">Giải pháp toàn diện</span>
            <h2 className="text-3xl sm:text-4xl font-black text-charcoal-900">Chăm sóc sức khỏe toàn diện cho bạn và gia đình</h2>
            <p className="text-neutral-500 text-base max-w-xl mx-auto">
              Chúng tôi cung cấp các gói dịch vụ được thiết kế cá nhân hóa, từ phòng ngừa bệnh tật đến điều trị chuyên sâu và phục hồi chức năng.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                title: "Khám sức khỏe tổng quát",
                desc: "Kiểm tra định kỳ giúp phát hiện sớm các nguy cơ tiềm ẩn. Gói khám linh hoạt cho mọi độ tuổi và nhu cầu.",
                icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
                points: ["Tầm soát ung thư", "Kiểm tra chức năng gan thận", "Tư vấn dinh dưỡng"],
              },
              {
                title: "Chăm sóc chuyên sâu",
                desc: "Điều trị trực tiếp với đội ngũ giáo sư, bác sĩ đầu ngành tại các bệnh viện tuyến trung ương.",
                icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86 .517l-.318.158a6 6 0 01-3.86.517L5.594 15.17a2 2 0 00-1.022.547l-.99.99a2 2 0 00-.582 1.414V20h16v-1.878a2 2 0 00-.582-1.414l-.99-.99z",
                points: ["Hội chẩn chuyên gia", "Phẫu thuật công nghệ cao", "Theo dõi bệnh mãn tính"],
                featured: true,
              },
              {
                title: "Chương trình Sống khỏe",
                desc: "Nâng cao chất lượng cuộc sống qua các chương trình chăm sóc tinh thần và thể chất chủ động.",
                icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
                points: ["Liệu pháp giảm căng thẳng", "Tập luyện phục hồi chức năng", "Detox và thanh lọc cơ thể"],
              },
            ].map((pkg, index) => (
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
      <section className="py-20 bg-neutral-50">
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
      <section id="packages" className="py-24 bg-white">
        <div className="container-luxury">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-brand font-bold tracking-widest text-xs uppercase">Gói khám sức khỏe tiêu biểu</span>
            <h2 className="text-3xl sm:text-4xl font-black text-charcoal-900">Lựa chọn giải pháp chăm sóc sức khỏe chủ động</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Gói Khám Tổng Quát",
                price: "1.200.000đ",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAu2Ee0I3FKsPhlmjcCE75GapMeDf2RT3rwMHFR0TpBNljtzGD7u9YmKmvcJjAmVzF3U6Rql12KPWHvCuYT-DsZ-4omGc4NXUP6NiD3ihaFaXnkQuQr1JYxyYzXzk0UAvbZK5KMel2JU6K2sw_BdiJ2Gfx7dMC0X5b1pS0Ixk2bLlphp26JiOgTPFJF8TKy5TaqZbP7atecBBrXxrxpc5W7cH04o1dWBpmMoQSBmnq6pIUC7wi7FnA532pJO3BvAYyjctqDex0T",
                points: ["Xét nghiệm huyết học, sinh hóa cơ bản", "Siêu âm bụng tổng quát, X-Quang phổi", "Tư vấn sức khỏe tổng thể với bác sĩ chuyên khoa"],
              },
              {
                title: "Gói Tầm Soát Ung Thư",
                price: "3.500.000đ",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDaZ4jNyUlZtYVEE8orou5npwt4c5doqVnhdYg_-JmgDwOFdFziJTNMp-wHLfwteOBrCzHQDwLXYqOC3Gavliuxvx5-aL_exquqLzDxdh99wok5qa_YQzrL_0vYGw8BhF-VXe_vLCUblYCYX-tyOLeqnlTWmVznzrXb_1X2yUdLuonozdYttUsy82krY1uY5lhksY7xFKyExD1OlyqhX1xYlawHn-UvmV8gUzxkGUdPHNH90nIS4N5aZSHGUsKRtfUTdMZ-2BSf",
                points: ["Xét nghiệm các chỉ số dấu ấn ung thư", "Chụp CT/MRI vùng bụng, ngực theo chỉ định", "Tư vấn trực tiếp với Giáo sư, chuyên gia Ung bướu"],
              },
              {
                title: "Gói VIP Executive",
                price: "7.500.000đ",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuC40fF0ZreVVKTUflrGQLYAaZ2CXHTaLB-EEjKTHEuXrybQSK6XcieCkOCzBPIk1gGas1WpsUdzF-98fHSkKLthSKFYGuOG_3tbkFc1sE6FhbEpTvfYKA1fiyrCJ8OsKvOzp9xpPL66o6n6eRBXyaCFT8olvhL8-80oLeb9gkK9gSBAUlrouTi8DR25B9PK73MINVJVDPW99jhnK7qW49pmsAgR1Buqp5R5wlHC1Gzs5hhcPUxSoH3dAfDxQbDmS72ZhMqO7I3q",
                points: ["Khám lâm sàng toàn diện 15 chuyên khoa", "Hệ thống xét nghiệm Gen giải mã bệnh lý sớm", "Dịch vụ phòng chờ VIP & ăn trưa dinh dưỡng"],
              },
            ].map((pkg, index) => (
              <div key={index} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden flex flex-col hover:shadow-luxury transition-all duration-300 group">
                <div className="h-56 overflow-hidden">
                  <img
                    alt={pkg.title}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                    src={pkg.img}
                  />
                </div>
                <div className="p-8 flex-1 flex flex-col space-y-6">
                  <h3 className="text-2xl font-bold text-charcoal-900 group-hover:text-brand transition-colors">
                    {pkg.title}
                  </h3>
                  <p className="text-brand font-black text-2xl">{pkg.price}</p>
                  <ul className="space-y-3 flex-1">
                    {pkg.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2 text-sm text-neutral-500">
                        <svg className="w-4 h-4 text-brand shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/dat-lich" className="w-full text-center bg-brand text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md">
                    Đăng ký khám ngay
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Hospitals */}
      <section className="py-20 bg-neutral-50">
        <div className="container-luxury">
          <div className="mb-12">
            <h2 className="text-3xl font-black text-charcoal-900">Bệnh Viện Đối Tác Hàng Đầu</h2>
            <p className="text-neutral-500 mt-2">Kết nối với các trung tâm y tế uy tín và cơ sở hạ tầng hiện đại nhất.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "BV Quốc tế Vinmec",
                loc: "Bình Thạnh, TP. Hồ Chí Minh",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAwSRuEHmP5_7dxESsC5DcruO9oJzoq7lyJfp7VMb4Jwq5GJiZmUKH6TcI_dgX-SDxZxZIWwBQXJs3da-8lDDetDcLkwMT_5CPFl7YbffwzoZiMXAtPSyKygxa0v8xAw0cAc5MmQZORzD-oeozviEnNTgo_jItKOgdJqyFjlCdgidGV9TW-DLiOhcGGJazaiU3UXMbdbYG2Ex4BLtlQln4MrsVbqXjiUGwjFfQFHun1k6hHJmcoF7BF4A6RoAeXfh0ho0UwjPir",
                tag: "JCI ACCREDITED",
                spec: "Sản-Nhi, Tim Mạch",
              },
              {
                title: "BV Đại học Y Dược",
                loc: "Quận 5, TP. Hồ Chí Minh",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBbTGRMM7tnfHHE8hX6c4pXRqkPSgP2Y_lMaja8jX1BM6vNGWk1yboX7BxPlX4UhlRQhXsZjd7Bqm28eE8BPS5JHx-02VNZKxmvwppG9a7INO_v7HHJpdJH0Sd519nqm_Tnrxhgd-PfhULgDZLPgPgk3e4JGimJXwmqrFZRgR7Rm7umQSoTgfOXCqartz8TH_CSl4gKZ5pA_uLsjEK5G84Y5xqwecqkmQ7JlXSf3CIsVFdB5ajfJcVWyDbMc0mVhEc4vRFAYNcC",
                tag: "TOP 1 CHUYÊN MÔN",
                spec: "Gan Mật, Thần Kinh",
              },
              {
                title: "BV Pháp Việt (FV)",
                loc: "Quận 7, TP. Hồ Chí Minh",
                img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBP_8GToL8EqfWjZrJRJcPrw1XhCgBSiYOBpX45zo0MELwM7S_5wZnTx0n4sDtaaS3R-jCSqY3xs7YZfVP3kK4mg808AeTXU3o2yclw-4jydco4ihwEMOyxIO34WI9pQy_PlMy_yTfP_ASm3ElEkSxcfoKuYMw4HpfYE0TxwHfuSoOtW5Ad68bsDnM7m2z2aIi2N5F5f9BE9LAPOCnSaS-_GxOoCz0l7QjPMr2f-NlNqSLPEkI7Zw3iyfZsgl9OkgPecoY_nWF1",
                tag: "INTERNATIONAL",
                spec: "Ung Bướu, Chỉnh Hình",
              },
            ].map((hosp, index) => (
              <div key={index} className="bg-white rounded-2xl overflow-hidden border border-neutral-200 hover:shadow-soft-lg transition-transform hover:-translate-y-0.5 duration-300">
                <div className="h-56 bg-cover bg-center" style={{ backgroundImage: `url('${hosp.img}')` }} />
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
                    <Link href="/dat-lich" className="bg-neutral-100 hover:bg-brand hover:text-white text-neutral-600 transition-colors p-2 rounded-xl">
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
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">500+</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Bác Sĩ Chuyên Khoa</span>
          </div>
          <div className="space-y-1">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">150k+</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Bệnh Nhân Tin Tưởng</span>
          </div>
          <div className="space-y-1">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">30+</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Bệnh Viện Đối Tác</span>
          </div>
          <div className="space-y-1">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black block">99%</span>
            <span className="text-[10px] tracking-widest font-bold uppercase opacity-85">Tỉ Lệ Hài Lòng</span>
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
