"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export const CompanySection = () => (
  <section className="py-10 sm:py-16">
    <div className="container-luxury grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        className="overflow-hidden rounded-2xl border border-slate-200 shadow-xs"
      >
        <img
          src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1000&q=80"
          alt="Không gian phòng khám hiện đại VitaCare"
          className="aspect-[4/3] h-full w-full object-cover"
        />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        className="space-y-4"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Triết lý y khoa</span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
          Y học chính xác, tiếp đón chu đáo và phác đồ cá thể hóa
        </h2>
        <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
          Tại VitaCare Clinic, chúng tôi tin rằng trải nghiệm khám chữa bệnh hiệu quả bắt đầu từ việc lắng nghe người bệnh một cách tỉ mỉ. Chúng tôi xây dựng quy trình tiếp đón khép kín không chờ đợi, liên thông dữ liệu hồ sơ bệnh án điện tử và minh bạch mọi khoản chi phí.
        </p>
        <ul className="grid gap-2.5 sm:grid-cols-2 pt-2">
          {[
            "Hệ thống phòng khám sạch vô trùng",
            "Máy móc cận lâm sàng thế hệ mới",
            "Bác sĩ chuyên khoa đầu ngành",
            "Đặt hẹn trực tuyến - Tiếp đón ưu tiên",
            "Đơn thuốc điện tử & Nhắc lịch thông minh",
            "Hỗ trợ tư vấn từ xa Telehealth 1:1",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  </section>
);
