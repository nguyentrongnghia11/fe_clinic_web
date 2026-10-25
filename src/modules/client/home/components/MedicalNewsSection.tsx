"use client";

import Link from "next/link";

export default function MedicalNewsSection() {
  return (
    <section className="py-12">
      <div className="container-luxury">
        <div className="text-center mb-10 max-w-2xl mx-auto space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-teal-900 uppercase tracking-wide">
            Kiến Thức Y Khoa Mới Nhất
          </h2>
          <p className="text-neutral-500 text-xs sm:text-sm">
            Cập nhật những thông tin y tế hữu ích từ các chuyên gia hàng đầu để bảo vệ sức khỏe gia đình bạn.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured News Card */}
          <Link
            href="/tin-tuc"
            className="lg:col-span-7 relative group rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-end h-full min-h-[370px]"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAyBUOpr1LN4UdueyT1bCZ1gKwGsvmEOKfNQPezJPpiAimtboyK-oSN8sHy9Ss53PvDrTMX1jCx1Lkv-K4txO0nLRxfZMOXtvX-5V96g3yW3GSmtFX_oeOJRcaorM1FwZofLZC5_-nuDRUIivCH4IopgpKN_DGSfdAQfMdwP9j14JKJ3LXwzmgTLeijwryvqJSFgoTisIiJ2Q9l_GO6E6JyRJJjzZA15JiTeaEjtccZ1RLa5qiklDcDygtJXq0cmyMsgtyuFh3Z')",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
            <div className="relative z-10 p-7 text-white space-y-3">
              <span className="bg-brand px-3 py-1 rounded-md text-[10px] font-bold uppercase inline-block tracking-wider">
                Tin Nổi Bật
              </span>
              <h3 className="text-xl sm:text-2xl font-bold leading-tight line-clamp-2">
                Ứng dụng AI trong chẩn đoán ung thư sớm: Bước tiến mới tại Việt Nam
              </h3>
              <p className="text-xs sm:text-sm opacity-90 line-clamp-2">
                Các chuyên gia đang triển khai hệ thống phân tích hình ảnh AI giúp tăng tỉ lệ chẩn đoán chính xác lên đến 98%...
              </p>
              <div className="flex items-center gap-3 text-xs opacity-80 pt-1">
                <span>12 Th05, 2024</span>
                <span>•</span>
                <span>2.450 lượt xem</span>
              </div>
            </div>
          </Link>
          {/* News List Side */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-3.5 h-full">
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
              <Link
                key={index}
                href="/tin-tuc"
                className="flex items-center gap-3.5 p-3.5 bg-white rounded-lg border border-slate-200/50 hover:border-emerald-600 hover:shadow-sm transition-all cursor-pointer group flex-1"
              >
                <div
                  className="w-22 h-22 rounded-lg flex-none bg-cover bg-center overflow-hidden"
                  style={{ backgroundImage: `url('${news.img}')` }}
                />
                <div className="flex flex-col justify-between min-w-0 flex-1 py-0.5 h-full">
                  <div className="space-y-1">
                    <span className="text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                      {news.cat}
                    </span>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
                      {news.title}
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-400">{news.time}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
