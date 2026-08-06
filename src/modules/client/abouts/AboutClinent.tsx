"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowsOut,
  Buildings,
  ChartLineUp,
  CheckCircle,
  Medal,
  ShieldCheck,
  Sparkle,
  Target,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { ContactService } from "../contacts/services/contact.service";

const STATS = [
  { value: "1.000+", label: "Hội viên môi giới", icon: UsersThree },
  { value: "50+", label: "Chi hội toàn quốc", icon: Buildings },
  { value: "5.000+", label: "Giao dịch thành công", icon: ChartLineUp },
  { value: "10+", label: "Năm kinh nghiệm", icon: Medal },
];

const VALUES = [
  { icon: Medal, title: "Chuyên môn", description: "Đội ngũ chuyên gia và môi giới không ngừng nâng cao năng lực nghiệp vụ." },
  { icon: Sparkle, title: "Đổi mới", description: "Ứng dụng công nghệ và dữ liệu để nâng cao hiệu quả giao dịch bất động sản." },
  { icon: ShieldCheck, title: "Minh bạch", description: "Thông tin rõ ràng, quy trình chuẩn hóa và pháp lý được kiểm tra cẩn trọng." },
  { icon: Target, title: "Bền vững", description: "Kiến tạo giá trị dài hạn cho khách hàng, đối tác và cộng đồng môi giới." },
];

const CULTURE_POSTERS = [
  { src: "/imgs/gioithieu/36dieucotloi.png", title: "36 điều cốt lõi", caption: "Tinh vi - Đoàn kết" },
  { src: "/imgs/gioithieu/5bangcuuchuong.png", title: "Bảng cửu chương", caption: "Danh vọng - Vĩ đại" },
  { src: "/imgs/gioithieu/5vongdankhach.png", title: "5 vòng dẫn khách", caption: "Cống hiến - Giàu sang" },
];

const HeroSection = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 80]);

  return (
    <section className="relative flex min-h-[620px] items-end overflow-hidden md:min-h-[72vh] md:items-center">
      <motion.img
        src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=85"
        alt="Các tòa nhà hiện đại tại trung tâm thành phố"
        className="absolute inset-0 h-[112%] w-full object-cover"
        style={{ y }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/95 via-charcoal-900/70 to-charcoal-900/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-transparent to-transparent md:hidden" />

      <div className="container-luxury relative z-10 pb-24 pt-28 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="max-w-3xl"
        >
          <span className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase text-gold-300">
            <span className="h-px w-8 bg-gold-400" />
            Về chúng tôi
          </span>
          <h1 className="text-4xl font-bold uppercase leading-tight text-white sm:text-5xl lg:text-6xl">
            Bất động sản <span className="text-gold-400">Sổ Đỏ</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 md:text-lg">
            Nền tảng môi giới kết nối người mua, người bán và nhà đầu tư với những sản phẩm có
            thông tin rõ ràng, pháp lý minh bạch.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

const StatsSection = () => (
  <section className="relative z-20 -mt-10 pb-12 md:-mt-14 md:pb-16">
    <div className="container-luxury">
      <div className="mx-auto grid max-w-6xl grid-cols-2 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-luxury lg:grid-cols-4">
        {STATS.map(({ value, label, icon: Icon }, index) => (
          <div
            key={label}
            className={`flex min-h-32 items-center gap-3 p-5 sm:p-6 md:min-h-36 ${index % 2 === 0 ? "border-r border-neutral-200" : ""} ${index < 2 ? "border-b border-neutral-200 lg:border-b-0" : ""} ${index > 0 ? "lg:border-l lg:border-neutral-200" : ""} lg:border-r-0`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#fff8e7] text-[#c9a84c] sm:h-12 sm:w-12">
              <Icon size={22} weight="fill" />
            </span>
            <div className="min-w-0">
              <p className="text-2xl font-extrabold leading-none text-charcoal-900 sm:text-3xl">{value}</p>
              <p className="mt-2 text-xs leading-5 text-neutral-500 sm:text-sm">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const CompanySection = () => (
  <section className="pb-16 pt-4 md:pb-24">
    <div className="container-luxury grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="overflow-hidden rounded-lg">
        <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=85" alt="Không gian làm việc của đội ngũ Sổ Đỏ" className="aspect-[4/3] h-full w-full object-cover" />
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
        <span className="text-xs font-bold uppercase text-[#c9a84c]">Bất động sản Sổ Đỏ</span>
        <h2 className="mt-3 text-3xl font-bold uppercase leading-tight text-charcoal-900 md:text-4xl">
          Đồng hành trong mỗi <span className="text-[#c9a84c]">giao dịch</span>
        </h2>
        <p className="mt-5 text-base leading-7 text-neutral-600">
          Chúng tôi xây dựng hệ thống môi giới lấy tính minh bạch, tốc độ phản hồi và chất lượng
          tư vấn làm nền tảng. Mỗi sản phẩm được trình bày rõ ràng để khách hàng có đủ thông tin
          trước khi ra quyết định.
        </p>
        <ul className="mt-7 grid gap-3 sm:grid-cols-2">
          {["Thông tin sản phẩm rõ ràng", "Hỗ trợ kiểm tra pháp lý", "Mạng lưới chuyên viên rộng", "Đồng hành xuyên suốt giao dịch"].map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm font-semibold text-neutral-700">
              <CheckCircle className="mt-0.5 shrink-0 text-[#15803D]" size={18} weight="fill" />
              {item}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  </section>
);

const PurposeSection = () => (
  <section className="border-y border-[#eadfce] bg-[#fffaf1] py-16 md:py-20">
    <div className="container-luxury">
      <div className="mx-auto max-w-3xl text-center">
        <span className="text-xs font-bold uppercase text-[#c9a84c]">Định hướng phát triển</span>
        <h2 className="mt-3 text-3xl font-bold uppercase leading-tight text-charcoal-900 md:text-4xl">
          Tầm nhìn, sứ mệnh và <span className="text-[#c9a84c]">giá trị cốt lõi</span>
        </h2>
        <p className="mt-4 text-base leading-7 text-neutral-500">
          Xây dựng hệ sinh thái môi giới chuyên nghiệp, nơi công nghệ hỗ trợ con người tạo ra các
          giao dịch minh bạch và bền vững.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map(({ icon: Icon, title, description }, index) => (
          <motion.article key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} className="rounded-lg border border-neutral-200 bg-white p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#fff8e7] text-[#c9a84c]">
              <Icon size={22} weight="fill" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-charcoal-900">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-500">{description}</p>
          </motion.article>
        ))}
      </div>
    </div>
  </section>
);

const CultureSection = () => {
  const [activePoster, setActivePoster] = useState<(typeof CULTURE_POSTERS)[number] | null>(null);

  useEffect(() => {
    if (!activePoster) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePoster(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePoster]);

  return (
  <section className="py-10">
    <div className="container-luxury">
      <div className="mb-9 max-w-3xl">
        <span className="text-xs font-bold uppercase text-[#c9a84c]">Bản sắc đội ngũ</span>
        <h2 className="mt-3 text-3xl font-bold uppercase leading-tight text-charcoal-900 md:text-4xl">
          Văn hóa <span className="text-[#c9a84c]">Bất động sản Sổ Đỏ</span>
        </h2>
        <p className="mt-4 text-base leading-7 text-neutral-500">
          Những nguyên tắc định hướng tư duy, cách làm việc và chuẩn mực phục vụ khách hàng của
          đội ngũ môi giới Bất động sản Sổ Đỏ.
        </p>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {CULTURE_POSTERS.map((poster, index) => (
          <motion.article
            key={poster.src}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="w-[82vw] shrink-0 snap-center overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-soft sm:w-auto"
          >
            <button type="button" onClick={() => setActivePoster(poster)} className="group block w-full text-left">
              <div className="relative aspect-[1124/1402] overflow-hidden bg-[#fff8e7]">
                <img src={poster.src} alt={`${poster.title} của Môi giới Bất động sản Sổ Đỏ`} loading="lazy" className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.015]" />
                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 text-charcoal-900 shadow-sm">
                  <ArrowsOut size={17} weight="bold" />
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <h3 className="text-base font-bold text-charcoal-900">{poster.title}</h3>
                  <p className="mt-1 text-xs text-neutral-500">{poster.caption}</p>
                </div>
              </div>
            </button>
          </motion.article>
        ))}
      </div>
    </div>

    <AnimatePresence>
      {activePoster && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setActivePoster(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={activePoster.title}
        >
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="relative flex h-full max-h-[94vh] w-full max-w-5xl items-center justify-center">
            <img src={activePoster.src} alt={`${activePoster.title} của Môi giới Bất động sản Sổ Đỏ`} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
            <button type="button" onClick={() => setActivePoster(null)} className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-charcoal-900 shadow-lg transition-colors hover:bg-neutral-100" aria-label="Đóng ảnh">
              <X size={20} weight="bold" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  </section>
  );
};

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
        email: `${form.phone.replace(/\D/g, "")}@moigioibatdongsansodo.com`,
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

  const fieldClass = "w-full rounded-none border-0 border-b border-white/30 bg-transparent px-0 pb-1.5 pt-2 text-sm leading-5 text-white shadow-none outline-none placeholder:text-white/35 transition-colors focus:border-x-0 focus:border-t-0 focus:border-b-gold-400 focus:outline-none focus:ring-0 focus:ring-offset-0 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0";

  return (
    <section className="-mb-4 border-b border-white/10 bg-charcoal-900 py-10 md:py-14">
      <div className="container-luxury grid gap-7 lg:grid-cols-[minmax(0,.8fr)_minmax(420px,1.2fr)] lg:items-start lg:gap-12">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase text-gold-400">Kết nối với Sổ Đỏ</p>
          <h2 className="mt-3 text-2xl font-bold leading-tight text-white md:text-3xl">Bạn cần tư vấn về bất động sản?</h2>
          <p className="mt-3 text-sm leading-6 text-white/60">Để lại thông tin, đội ngũ chuyên viên sẽ liên hệ và hỗ trợ nhu cầu của bạn trong thời gian sớm nhất.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-x-7 gap-y-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-white/70">Họ và tên</span>
            <input type="text" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Nhập họ và tên" className={fieldClass} />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-white/70">Số điện thoại</span>
            <input type="tel" required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="0901 234 567" className={fieldClass} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-white/70">Nội dung cần tư vấn</span>
            <textarea required rows={1} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Nhập nội dung của bạn" className={`${fieldClass} resize-none`} />
          </label>
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <p aria-live="polite" className={`text-sm ${status === "error" ? "text-red-300" : "text-emerald-300"}`}>
              {status === "success" && "Yêu cầu đã được gửi thành công."}
              {status === "error" && "Không thể gửi yêu cầu. Vui lòng thử lại."}
            </p>
            <button type="submit" disabled={sending} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gold-500 px-6 text-sm font-bold text-charcoal-900 transition-colors hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-60">
              {sending ? "Đang gửi..." : "Gửi yêu cầu"}
              {!sending && <ArrowRight size={17} weight="bold" />}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

const AboutClinent = () => (
  <main className="min-h-screen bg-cream-gradient">
    <HeroSection />
    <StatsSection />
    <CompanySection />
    <CultureSection />
    <PurposeSection />
    <ContactSection />
  </main>
);

export default AboutClinent;
