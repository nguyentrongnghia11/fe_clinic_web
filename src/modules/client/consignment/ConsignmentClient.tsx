"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";
import { motion, Variants } from "framer-motion";
import {
  FaHome,
  FaShieldAlt,
  FaPaperPlane,
  FaArrowRight,
  FaPhoneAlt,
  FaCoins,
  FaSearchDollar,
  FaClock,
} from "react-icons/fa";
import {
  Check,
  User,
  Phone,
  Envelope,
  Buildings,
  CurrencyDollar,
  Compass,
  Stairs,
  DoorOpen,
  MapPin,
  Note,
  Certificate,
} from "@phosphor-icons/react";

// Import dynamic SunEditer to prevent SSR hydration errors
const SunEditer = dynamic(
  () => import("@/modules/client/common/components/SunEditer"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[200px] w-full animate-pulse rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center justify-center text-neutral-400 text-xs">
        Đang tải trình soạn thảo...
      </div>
    ),
  }
);

const BASE_API = process.env.NEXT_PUBLIC_API_URL;

const DEMAND_OPTIONS = [
  { value: "can-ban", label: "Cần bán", icon: "/imgs/icons/ky-gui/can-ban.png" },
  { value: "can-mua", label: "Cần mua", icon: "/imgs/icons/ky-gui/can-mua.png" },
  { value: "cho-thue", label: "Cho thuê", icon: "/imgs/icons/ky-gui/cho-thue.png" },
  { value: "can-thue", label: "Cần thuê", icon: "/imgs/icons/ky-gui/can-thue.png" },
];

const PROPERTY_TYPE_OPTIONS = [
  "Chung cư",
  "Nhà phố",
  "Biệt thự, liền kề",
  "Đất thổ cư",
  "Đất nền dự án",
];

const DIRECTION_OPTIONS = [
  "Đông",
  "Tây",
  "Nam",
  "Bắc",
  "Đông Nam",
  "Đông Bắc",
  "Tây Nam",
  "Tây Bắc",
];

const PHONE_REGEX = /^0\d{9}$/;

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  demand: string;
  propertyType: string;
  price: string;
  frontage: string;
  direction: string;
  floors: string;
  rooms: string;
  address: string;
  content: string;
  website: string;
}

const initialForm: FormState = {
  fullName: "",
  phone: "",
  email: "",
  demand: "can-ban",
  propertyType: PROPERTY_TYPE_OPTIONS[0],
  price: "",
  frontage: "",
  direction: "",
  floors: "",
  rooms: "",
  address: "",
  content: "",
  website: "",
};

const toOptionalNumber = (value: string): number | undefined => {
  const so = Number(value.replace(/[^\d.]/g, ""));
  return value.trim() && Number.isFinite(so) ? so : undefined;
};

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const ConsignmentClient = () => {
  const [formData, setFormData] = useState<FormState>(initialForm);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContentChange = (content: string) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!PHONE_REGEX.test(formData.phone.trim())) {
      toast.error("Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)");
      return;
    }

    const priceNumber = toOptionalNumber(formData.price);
    const frontageNumber = toOptionalNumber(formData.frontage);
    const floorsNumber = toOptionalNumber(formData.floors);
    const roomsNumber = toOptionalNumber(formData.rooms);

    setSending(true);
    try {
      const response = await fetch(`${BASE_API}/consignmentapi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          demand: formData.demand,
          propertyType: formData.propertyType,
          ...(priceNumber !== undefined ? { price: priceNumber } : {}),
          ...(frontageNumber !== undefined ? { frontage: frontageNumber } : {}),
          ...(formData.direction.trim() ? { direction: formData.direction.trim() } : {}),
          ...(floorsNumber !== undefined ? { floors: floorsNumber } : {}),
          ...(roomsNumber !== undefined ? { rooms: roomsNumber } : {}),
          address: formData.address.trim(),
          ...(formData.content.trim() ? { content: formData.content.trim() } : {}),
          ...(formData.website ? { website: formData.website } : {}),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const message = Array.isArray(errorData?.message)
          ? errorData.message[0]
          : errorData?.message;
        throw new Error(message || "Gửi yêu cầu thất bại, vui lòng thử lại");
      }

      setSubmitted(true);
      toast.success("Đăng ký ký gửi bất động sản thành công!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setSending(false);
    }
  };

  const resetForm = () => {
    setFormData(initialForm);
    setSubmitted(false);
  };

  return (
    <div className="w-full bg-[#FAF6F0] min-h-screen text-[#1A1A2E] font-sans pb-16 pt-6">

      {/* ── SEO Title (Invisible) ── */}
      <div className="sr-only">
        <h1>Ký gửi nhà đất Sổ Đỏ - Dịch vụ mua bán, chuyển nhượng, cho thuê bất động sản uy tín</h1>
      </div>

      {/* 1. TIÊU ĐỀ TRANG (Màu Vàng Kim, Cơ bản & Tinh tế) */}
      <section className="container-luxury py-6 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-3xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            variants={scaleIn}
            className="inline-flex items-center gap-2 mb-3.5 px-4 py-1.5 rounded-full bg-[#c9a84c]/10 border border-[#c9a84c]/30"
          >
            <Certificate weight="fill" className="text-[#c9a84c] text-base" />
            <span className="text-[#c9a84c] text-xs font-bold tracking-widest uppercase">
              BẤT ĐỘNG SẢN SỔ ĐỎ
            </span>
          </motion.div>

          {/* Tiêu đề chính màu Vàng Kim */}
          <motion.h1
            variants={fadeInUp}
            className="text-3xl md:text-5xl font-black text-[#c9a84c] leading-tight uppercase tracking-wider mb-3"
          >
            Ký Gửi Bất Động Sản
          </motion.h1>

          {/* Slogan mô tả ngắn */}
          <motion.p
            variants={fadeInUp}
            className="text-sm md:text-base text-neutral-500 max-w-xl mx-auto leading-relaxed"
          >
            Tiếp nhận thông tin ký gửi mua bán, cho thuê nhà đất trực tuyến nhanh chóng, bảo mật và an toàn pháp lý.
          </motion.p>
        </motion.div>
      </section>

      {/* 2. BANNER TO HƠN (Giữ nguyên tỉ lệ ảnh gốc 16/9 để không mất chi tiết) */}
      <section className="container-luxury pb-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-6xl"
        >
          <div className="relative aspect-[16/9] md:aspect-[1.85/1] overflow-hidden rounded-[32px] shadow-lg border border-neutral-200/40">
            <img
              src="/imgs/banner/moigioibatdongsansodo2.jpg"
              alt="Môi giới Bất động sản Sổ Đỏ"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </motion.div>
      </section>

      {/* 3. FORM ĐĂNG KÝ KÝ GỬI (Được thiết kế lại ĐẸP MẮT & Tiêu đề Form ở GIỮA) */}
      <section className="container-luxury pb-16 pt-4">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-4xl mx-auto"
        >
          <div className="bg-white rounded-[32px] overflow-hidden shadow-2xl border border-neutral-200/80 w-full">

            {/* Form Header: Tiêu đề ở GIỮA */}
            <div className="bg-gradient-to-b from-[#c9a84c]/8 to-transparent pt-8 pb-4 px-6 md:px-8 border-b border-neutral-100 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-md border border-[#c9a84c]/20 flex items-center justify-center shrink-0">
                <Certificate weight="fill" className="text-3xl text-[#c9a84c]" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-black text-[#1A1A2E] tracking-tight uppercase">Đăng ký ký gửi nhà đất</h2>
                <p className="text-neutral-500 text-xs md:text-sm mt-1">Thông tin được bảo mật tuyệt đối bởi BĐS Sổ Đỏ</p>
              </div>
            </div>

            {/* Form Body */}
            <div className="pt-4 md:pt-6 pb-6 px-6 md:pb-10 md:px-10">
              {submitted ? (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="text-center py-12"
                >
                  <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-100">
                    <Check weight="bold" className="text-4xl text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#1A1A2E] mb-2">Đăng ký thành công!</h3>
                  <p className="text-neutral-500 max-w-sm mx-auto mb-8 text-sm leading-relaxed">
                    Cảm ơn bạn đã tin tưởng dịch vụ ký gửi BĐS Sổ Đỏ. Chúng tôi đã tiếp nhận yêu cầu và sẽ nhanh chóng liên hệ hỗ trợ bạn trực tiếp.
                  </p>
                  <button
                    onClick={resetForm}
                    className="px-8 py-3 bg-[#c9a84c] hover:bg-[#b4975a] text-white font-bold rounded-2xl shadow-md transition-all text-sm"
                  >
                    Ký gửi bất động sản khác
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">

                  {/* Honeypot chống spam bot */}
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    autoComplete="off"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="absolute -left-[9999px]"
                  />

                  {/* Lựa chọn nhu cầu (Radio Boxes) */}
                  <div>
                    <label className="block text-xs font-black text-[#c9a84c] uppercase tracking-wider mb-3 text-center lg:text-left">
                      Nhu cầu của bạn là gì? <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {DEMAND_OPTIONS.map((option) => (
                        <label
                          key={option.value}
                          className={`
                            relative flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-250 shadow-sm
                            ${formData.demand === option.value
                              ? "border-[#c9a84c] bg-[#c9a84c]/5 shadow-md scale-[1.02]"
                              : "border-neutral-200 bg-white hover:border-[#c9a84c]/40 hover:bg-neutral-50/50"
                            }
                          `}
                        >
                          <input
                            type="radio"
                            name="demand"
                            value={option.value}
                            checked={formData.demand === option.value}
                            onChange={handleChange}
                            className="sr-only"
                          />
                          <img
                            src={option.icon}
                            alt={option.label}
                            className="w-10 h-10 object-contain mb-1"
                          />
                          <span className={`text-xs font-black ${formData.demand === option.value ? "text-[#c9a84c]" : "text-neutral-700"}`}>
                            {option.label}
                          </span>
                          {formData.demand === option.value && (
                            <span className="absolute top-2 right-2">
                              <Check weight="bold" className="text-[#c9a84c] text-[10px]" />
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Section 1: Thông tin khách hàng */}
                  <div className="bg-[#FAF6F0]/70 rounded-[24px] p-6 border border-neutral-200/60 space-y-5 shadow-inner">
                    <h4 className="text-xs font-black text-[#c9a84c] uppercase tracking-widest flex items-center gap-2.5 pb-2 border-b border-neutral-200/50">
                      <User weight="fill" className="text-sm" />
                      Thông tin liên hệ khách hàng
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">
                          Họ và Tên <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                          minLength={2}
                          placeholder="VD: Nguyễn Văn A"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">
                          Số điện thoại <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          placeholder="VD: 0901234567"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">
                          Email liên lạc
                        </label>
                        <input
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="VD: ten@gmail.com"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Chi tiết tài sản */}
                  <div className="bg-[#FAF6F0]/70 rounded-[24px] p-6 border border-neutral-200/60 space-y-5 shadow-inner">
                    <h4 className="text-xs font-black text-[#c9a84c] uppercase tracking-widest flex items-center gap-2.5 pb-2 border-b border-neutral-200/50">
                      <Buildings weight="fill" className="text-sm" />
                      Chi tiết bất động sản ký gửi
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">
                          Loại hình BĐS <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <select
                            name="propertyType"
                            value={formData.propertyType}
                            onChange={handleChange}
                            className="w-full pl-4 pr-10 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 appearance-none cursor-pointer shadow-sm"
                          >
                            {PROPERTY_TYPE_OPTIONS.map((type) => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-neutral-500">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">
                          Giá dự kiến (VNĐ)
                        </label>
                        <input
                          name="price"
                          type="text"
                          inputMode="numeric"
                          value={formData.price}
                          onChange={handleChange}
                          placeholder="VD: 5.5 tỷ"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">
                          Địa chỉ / Khu vực <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          required
                          placeholder="VD: Quận 1, TP.HCM"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-855 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">Mặt tiền (m)</label>
                        <input
                          name="frontage"
                          type="text"
                          inputMode="decimal"
                          value={formData.frontage}
                          onChange={handleChange}
                          placeholder="VD: 6"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">Hướng BĐS</label>
                        <div className="relative">
                          <select
                            name="direction"
                            value={formData.direction}
                            onChange={handleChange}
                            className="w-full pl-4 pr-10 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-855 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 appearance-none cursor-pointer shadow-sm"
                          >
                            <option value="">Chọn hướng</option>
                            {DIRECTION_OPTIONS.map((dir) => (
                              <option key={dir} value={dir}>{dir}</option>
                            ))}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-neutral-500">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">Số tầng</label>
                        <input
                          name="floors"
                          type="text"
                          inputMode="numeric"
                          value={formData.floors}
                          onChange={handleChange}
                          placeholder="VD: 3"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-[#1A1A2E] mb-1.5 uppercase tracking-wider">Số phòng ngủ</label>
                        <input
                          name="rooms"
                          type="text"
                          inputMode="numeric"
                          value={formData.rooms}
                          onChange={handleChange}
                          placeholder="VD: 4"
                          className="w-full px-4 py-3.5 bg-white border border-neutral-200/90 rounded-xl text-sm text-neutral-850 focus:outline-none focus:border-[#c9a84c] focus:ring-4 focus:ring-[#c9a84c]/10 transition-all duration-200 placeholder:text-neutral-400 shadow-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Thông tin bổ sung - SunEditer */}
                  <div className="space-y-3">
                    <label className="block text-xs font-black text-[#c9a84c] uppercase tracking-wider flex items-center gap-2">
                      <Note weight="fill" className="text-sm" />
                      Mô tả chi tiết bổ sung &amp; Hình ảnh
                    </label>
                    <div className="rounded-[24px] overflow-hidden border border-neutral-200 shadow-sm bg-white">
                      <SunEditer
                        postData={formData.content}
                        setPostData={handleContentChange}
                      />
                    </div>
                  </div>

                  {/* Submit button */}
                  <motion.button
                    type="submit"
                    disabled={sending}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full py-[22px] bg-gradient-to-r from-[#c9a84c] to-[#b4975a] hover:from-[#b4975a] hover:to-[#a38649] disabled:opacity-60 disabled:cursor-not-allowed text-white font-black rounded-2xl shadow-lg transition-all duration-250 flex items-center justify-center gap-3 text-base uppercase tracking-wider"
                  >
                    {sending ? (
                      <>
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Đang gửi thông tin...</span>
                      </>
                    ) : (
                      <>
                        <FaPaperPlane className="text-sm" />
                        <span>Đăng ký ký gửi ngay</span>
                        <FaArrowRight className="text-sm" />
                      </>
                    )}
                  </motion.button>

                  <p className="text-center text-[10px] text-neutral-400">
                    Bằng việc gửi thông tin, bạn đồng ý với{" "}
                    <span className="text-[#c9a84c] font-semibold cursor-pointer hover:underline">Điều khoản dịch vụ</span>
                    {" "}và{" "}
                    <span className="text-[#c9a84c] font-semibold cursor-pointer hover:underline">Chính sách bảo mật</span>
                    {" "}của Sổ Đỏ.
                  </p>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* 4. QUYỀN LỢI KÝ GỬI (Làm thẻ Card nằm NGANG cạnh nhau trên Desktop) */}
      <section className="container-luxury py-16 border-t border-neutral-200/60 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <span className="text-[#c9a84c] text-xs font-bold tracking-widest uppercase bg-[#c9a84c]/10 px-3 py-1.5 rounded-full">
              Dịch vụ chuyên nghiệp
            </span>
            <h3 className="text-2xl md:text-3xl font-extrabold text-[#1A1A2E] mt-4 mb-3">
              Quyền lợi khi ký gửi tại BĐS Sổ Đỏ
            </h3>
            <p className="text-neutral-500 max-w-lg mx-auto text-xs md:text-sm">
              Chúng tôi bảo đảm quy trình làm việc chuẩn mực, minh bạch pháp lý và bảo mật tối đa thông tin chủ sở hữu.
            </p>
          </motion.div>

          {/* Các card Quyền lợi xếp HÀNG NGANG (Grid 4 cột trên Desktop) */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {[
              {
                icon: <FaShieldAlt className="text-2xl" />,
                title: "Bảo đảm pháp lý",
                desc: "Hỗ trợ kiểm tra quy hoạch, soạn thảo hợp đồng đặt cọc, chuyển nhượng và tư vấn pháp lý sổ đỏ trọn gói miễn phí.",
              },
              {
                icon: <FaSearchDollar className="text-2xl" />,
                title: "Thanh khoản tối ưu",
                desc: "Bất động sản của bạn được tiếp cận mạng lưới hàng ngàn nhà đầu tư nét và đội ngũ CTV bán hàng đông đảo toàn quốc.",
              },
              {
                icon: <FaClock className="text-2xl" />,
                title: "Tiết kiệm thời gian",
                desc: "Toàn bộ quy trình từ chụp ảnh thực tế, lọc khách hàng tiềm năng đến dẫn khách xem nhà đều được chúng tôi phụ trách.",
              },
              {
                icon: <FaCoins className="text-2xl" />,
                title: "Hoa hồng công khai",
                desc: "Cam kết không thu phí ngoài hợp đồng, chi phí dịch vụ rõ ràng, công bằng và cạnh tranh nhất thị trường.",
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                variants={scaleIn}
                className="group relative bg-[#FAF6F0]/30 hover:bg-white border border-neutral-200/75 hover:border-[#c9a84c]/30 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#c9a84c]/10 text-[#c9a84c] flex items-center justify-center mb-5 group-hover:bg-[#c9a84c] group-hover:text-white transition-all duration-300">
                    {item.icon}
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-[#1A1A2E] mb-2 group-hover:text-[#c9a84c] transition-colors">{item.title}</h3>
                  <p className="text-xs md:text-sm text-neutral-500 leading-relaxed group-hover:text-neutral-600 transition-colors">{item.desc}</p>
                </div>
                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-8 right-8 h-[3px] bg-[#c9a84c] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center rounded-t-full" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 5. HOTLINE / CTA SECTION */}
      <section className="container-luxury py-8">
        <motion.div
          className="bg-gradient-to-r from-[#c9a84c] to-[#b4975a] text-white rounded-3xl p-8 md:p-12 shadow-lg relative overflow-hidden max-w-6xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
        >
          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-[60px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6 z-10">
            <div className="text-center sm:text-left">
              <h3 className="text-xl md:text-2xl font-black mb-2">Bạn cần tư vấn ký gửi trực tiếp?</h3>
              <p className="text-white/80 text-xs md:text-sm max-w-md leading-relaxed">
                Liên hệ ngay hotline tổng đài hoặc nhấn nút gọi điện để chuyên viên giỏ hàng hỗ trợ định giá &amp; khảo sát nhà đất miễn phí.
              </p>
            </div>

            <motion.a
              href="tel:0909123456"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center gap-3 px-8 py-4 bg-white hover:bg-neutral-50 text-[#c9a84c] font-extrabold rounded-2xl shadow-md transition-all shrink-0 w-full sm:w-auto"
            >
              <FaPhoneAlt className="text-sm shrink-0 animate-bounce" />
              <span className="text-sm">Gọi: 0909 123 456</span>
            </motion.a>
          </div>
        </motion.div>
      </section>

    </div>
  );
};

export default ConsignmentClient;
