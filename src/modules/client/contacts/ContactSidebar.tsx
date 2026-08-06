"use client";

import { useMemo, useState } from "react";

const CONSULT_ITEMS = [
  { label: "Giám đốc Kinh doanh", value: "0767305619" },
  { label: "Hỗ trợ 24/7", value: "0767305619" },
];

const GridDotsIcon = () => (
  <svg
    className="w-4 h-4 shrink-0 text-red-500"
    viewBox="0 0 16 16"
    fill="currentColor"
  >
    <rect x="0" y="0" width="6" height="6" rx="1" />
    <rect x="9" y="0" width="6" height="6" rx="1" />
    <rect x="0" y="9" width="6" height="6" rx="1" />
    <rect x="9" y="9" width="6" height="6" rx="1" />
  </svg>
);

const ContactSidebar = () => {
  const [form, setForm] = useState({ fullName: "", phone: "", email: "" });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isValid = useMemo(() => {
    const phoneOk = form.phone.replace(/\D/g, "").length >= 8;
    return form.fullName.trim().length >= 2 && phoneOk;
  }, [form]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setSending(true);
    try {
      const { ApplicantService } = await import("./services/applicant.service");
      await ApplicantService.submit({
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        source: "contact-sidebar",
      });
      setSubmitted(true);
    } catch {
      // cho phép user thử lại
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Tư vấn trực tuyến ── */}
      <div className="rounded-2xl overflow-hidden shadow-card border border-neutral-100">
        <div className="bg-teal-800 text-white text-center font-bold uppercase tracking-wide py-4 text-sm md:text-base">
          Tư vấn trực tuyến
        </div>
        <div className="bg-white divide-y divide-dashed divide-neutral-200">
          {CONSULT_ITEMS.map((item) => (
            <div key={item.label} className="px-5 py-3">
              <div className="flex items-center gap-2.5">
                <GridDotsIcon />
                <span className="text-emerald-600 font-semibold text-sm">
                  {item.label}
                </span>
              </div>
              <a
                href={`tel:${item.value.replace(/\s/g, "")}`}
                className="flex items-center gap-2.5 mt-3 hover:opacity-80 transition-opacity"
              >
                <GridDotsIcon />
                <span className="text-red-600 font-extrabold text-lg">
                  {item.value}
                </span>
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* ── Đăng ký nhận thông tin ── */}
      <div className="rounded-2xl overflow-hidden shadow-card bg-teal-800 p-6">
        <h3 className="text-white text-center font-bold uppercase tracking-wide text-sm md:text-base mb-3">
          Đăng ký nhận thông tin
        </h3>
        <p className="text-white/90 text-sm mb-4">
          Ứng viên vui lòng đăng ký tại đây
        </p>

        {submitted ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-white mx-auto flex items-center justify-center mb-3">
              <svg
                className="w-6 h-6 text-teal-800"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <p className="text-white font-semibold text-sm mb-4">
              Đăng ký thành công!
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setForm({ fullName: "", phone: "", email: "" });
              }}
              className="text-white text-sm underline underline-offset-2 hover:opacity-80"
            >
              Đăng ký thêm
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              className="w-full rounded-lg border-none px-4 py-3 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-white"
              placeholder="Họ và tên"
              value={form.fullName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, fullName: e.target.value }))
              }
              required
            />
            <input
              className="w-full rounded-lg border-none px-4 py-3 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-white"
              placeholder="Số điện thoại"
              value={form.phone}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, phone: e.target.value }))
              }
              required
            />
            <input
              type="email"
              className="w-full rounded-lg border-none px-4 py-3 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-white"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
            <button
              type="submit"
              disabled={!isValid || sending}
              className="w-full py-3 rounded-lg text-white font-bold text-sm uppercase tracking-wide transition-all duration-200 disabled:opacity-50 bg-amber-500 hover:bg-amber-600 active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Đang gửi...
                </>
              ) : (
                "Đăng ký"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ContactSidebar;
