"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Activity,
  Award,
  Sparkles,
  ShieldCheck,
  Target,
  Users,
  CheckCircle2,
  HeartHandshake,
  Stethoscope,
  Clock,
  Calendar,
} from "lucide-react";
import { ContactService } from "../contacts/services/contact.service";

const STATS = [
  { value: "100.000+", label: "Lượt bệnh nhân tin chọn", icon: Users },
  { value: "50+", label: "Bác sĩ & Chuyên gia", icon: Stethoscope },
  { value: "4", label: "Cơ sở phòng khám hiện đại", icon: Building2 },
  { value: "99%", label: "Tỷ lệ hài lòng dịch vụ", icon: Award },
];

const VALUES = [
  {
    icon: Stethoscope,
    title: "Chuyên môn vững vàng",
    description: "Đội ngũ bác sĩ từ các bệnh viện tuyến đầu với hơn 20 năm kinh nghiệm trực tiếp thăm khám.",
  },
  {
    icon: Sparkles,
    title: "Tiên phong công nghệ",
    description: "Ứng dụng mô hình AI y khoa hỗ trợ chẩn đoán hình ảnh và hệ thống bệnh án điện tử liền mạch.",
  },
  {
    icon: ShieldCheck,
    title: "Chuẩn kiểm soát nhiễm khuẩn",
    description: "Hệ thống phòng khám đạt tiêu chuẩn vô trùng khắt khe, an toàn tuyệt đối cho người bệnh.",
  },
  {
    icon: HeartHandshake,
    title: "Tận tâm & Nhân văn",
    description: "Lấy bệnh nhân làm trung tâm, tư vấn phác đồ trung thực, thấu hiểu và đồng hành lâu dài.",
  },
];

const HeroSection = () => {
  return (
    <section className="relative flex min-h-[480px] sm:min-h-[560px] items-center overflow-hidden bg-slate-900 text-white">
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1920&q=80"
          alt="Phòng khám Đa khoa VitaCare Clinic"
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
      </div>

      <div className="container-luxury relative z-10 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl space-y-4"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Hệ thống y tế chuẩn quốc tế
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase leading-tight text-white">
            Về Phòng khám <span className="text-emerald-400">VitaCare</span>
          </h1>
          <p className="text-xs sm:text-base leading-relaxed text-slate-300 max-w-xl">
            VitaCare Clinic là hệ thống phòng khám đa chuyên khoa hiện đại, kết hợp y học chứng cứ và giải pháp chuyển đổi số y tế, mang đến trải nghiệm chăm sóc sức khỏe toàn diện và chu đáo cho mọi gia đình.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/dat-lich"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition shadow-xs cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Đặt lịch khám ngay</span>
            </Link>
            <Link
              href="/dich-vu"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <span>Xem dịch vụ y tế</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const StatsSection = () => (
  <section className="relative z-20 -mt-8 sm:-mt-12 pb-10">
    <div className="container-luxury">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        {STATS.map(({ value, label, icon: Icon }, index) => (
          <div
            key={label}
            className={`flex items-center gap-3 p-2 sm:p-3 ${
              index < 2 ? "border-b lg:border-b-0 pb-3" : ""
            } ${index % 2 === 0 ? "border-r sm:border-r-0 lg:border-r" : ""}`}
          >
            <span className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">{value}</p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-snug">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const CompanySection = () => (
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

const PurposeSection = () => (
  <section className="border-y border-slate-200 bg-slate-50 py-12 sm:py-16">
    <div className="container-luxury">
      <div className="mx-auto max-w-2xl text-center space-y-2 mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Giá trị cốt lõi</span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Cam kết chất lượng dịch vụ y tế
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Bốn trụ cột tạo dựng uy tín và sự tin tưởng của hàng vạn bệnh nhân cùng gia đình qua nhiều năm.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map(({ icon: Icon, title, description }, index) => (
          <motion.article
            key={title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.06 }}
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-shadow"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Icon className="w-5 h-5" />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{description}</p>
          </motion.article>
        ))}
      </div>
    </div>
  </section>
);

const ContactSection = () => {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setStatus("idle");

    try {
      await ContactService.submit({
        fullName: form.name,
        email: `${form.phone.replace(/\D/g, "")}@vitacare.vn`,
        phone: form.phone,
        subject: "Yêu cầu tư vấn từ trang giới thiệu",
        message: form.message,
      });
      setForm({ name: "", phone: "", message: "" });
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="bg-slate-900 text-white py-12 sm:py-16">
      <div className="container-luxury grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Đồng hành sức khỏe</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
            Bạn cần hỗ trợ tư vấn dịch vụ y tế?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Để lại thông tin, điều phối viên y tế VitaCare sẽ liên hệ trực tiếp để giải đáp và hỗ trợ bạn đặt lịch phù hợp.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-slate-300">Họ và tên *</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nhập họ và tên"
                className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-400 outline-none focus:border-emerald-400"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-300">Số điện thoại *</span>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0912 345 678"
                className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-400 outline-none focus:border-emerald-400"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-slate-300">Nhu cầu thăm khám</span>
            <textarea
              rows={2}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Ví dụ: Đặt lịch khám tổng quát, tư vấn gói khám..."
              className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-400 outline-none focus:border-emerald-400 resize-none"
            />
          </label>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            {status === "success" && (
              <p className="text-xs text-emerald-400 font-semibold">Gửi yêu cầu thành công! Chúng tôi sẽ sớm liên hệ.</p>
            )}
            {status === "error" && (
              <p className="text-xs text-rose-400 font-semibold">Gửi không thành công. Vui lòng thử lại sau.</p>
            )}
            <button
              type="submit"
              disabled={sending}
              className="w-full sm:w-auto ml-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <span>{sending ? "Đang gửi..." : "Gửi thông tin"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

const AboutClinent = () => (
  <main className="min-h-screen bg-white">
    <HeroSection />
    <StatsSection />
    <CompanySection />
    <PurposeSection />
    <ContactSection />
  </main>
);

export default AboutClinent;
