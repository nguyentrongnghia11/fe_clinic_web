"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X, Check, CircleNotch, Briefcase } from "@phosphor-icons/react";

type ApplyFormData = {
  fullName: string;
  phone: string;
  email: string;
};

export default function ApplyNowModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState<ApplyFormData>({
    fullName: "",
    phone: "",
    email: "",
  });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // dùng để trigger animation trượt vào sau khi mount (tránh mất transition)
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  // Giữ tham chiếu onClose ổn định — cha có thể truyền một arrow function
  // mới mỗi lần render, nếu đưa thẳng onClose vào dependency của effect thì
  // effect (và timer 3s bên dưới) sẽ bị huỷ/tạo lại liên tục, không bao giờ
  // kịp chạy hết 3 giây.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      // reset state mỗi lần mở
      setSubmitted(false);
      setSending(false);
      setForm({ fullName: "", phone: "", email: "" });

      // Không khóa cuộn trang (document.body.style.overflow) để người dùng
      // vẫn lướt chuột lên xuống trang web bình thường khi form đang mở.

      // Dùng 2 lớp requestAnimationFrame lồng nhau + ép reflow: đảm bảo
      // trình duyệt đã thực sự "vẽ" xong trạng thái ẩn ban đầu (translate
      // 120%, opacity 0) trước khi bật class hiện ra. Chỉ 1 rAF là chưa đủ
      // tin cậy — React 18 có thể gộp nó vào cùng lần render đầu, khiến
      // transition bị bỏ qua và card nhảy thẳng vào (khựng, không mượt).
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        // ép reflow để chốt trạng thái ẩn vào DOM trước khi đổi class
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        cardRef.current?.offsetHeight;
        raf2 = requestAnimationFrame(() => setShown(true));
      });

      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    } else {
      setShown(false);
      // đợi hết transition rồi mới unmount hẳn khỏi DOM
      const timeout = setTimeout(() => setMounted(false), 400);
      return () => clearTimeout(timeout);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Gửi thành công rồi mà người dùng không thao tác gì thêm -> tự đóng sau 3s
  useEffect(() => {
    if (!submitted) return;

    const timeout = setTimeout(() => {
      onCloseRef.current();
    }, 3000);

    return () => clearTimeout(timeout);
  }, [submitted]);

  const isValid = useMemo(() => {
    const phoneOk = form.phone.replace(/\D/g, "").length >= 8;
    const emailOk = /\S+@\S+\.\S+/.test(form.email);
    return form.fullName.trim().length >= 2 && phoneOk && emailOk;
  }, [form]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const payload = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      source: "apply-now-modal",
    };

    setSending(true);
    try {
      const { ApplicantService } =
        await import("../../contacts/services/applicant.service");
      console.log("Payload gửi đi:", form);
      await ApplicantService.submit(payload);
      setSubmitted(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error: unknown) {
      console.error("Lỗi khi gửi form:", error);
    } finally {
      setSending(false);
    }
  };

  if (!mounted) return null;

  const inputClass =
    "w-full rounded-lg bg-white border border-neutral-300 px-4 py-2.5 text-sm sm:text-base text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500 transition-all duration-200";
  const labelClass = "block text-xs sm:text-sm font-bold text-neutral-800 mb-1.5";

  return (
    // pointer-events-none để không chặn thao tác với trang web phía sau,
    // chỉ khung form (pointer-events-auto) mới bắt sự kiện chuột
    <div className="fixed inset-0 z-[10000] pointer-events-none">
      {/* Khung form trượt hẳn từ ngoài mép phải màn hình vào, neo phía trên nút Ứng tuyển ngay */}
      <div className="relative h-full flex items-end justify-end px-3 sm:px-6 pb-24 sm:pb-28">
        <div
          ref={cardRef}
          className={`pointer-events-auto w-full max-w-sm bg-[#FCFAF6] border-2 border-gold-500/60 rounded-2xl shadow-2xl overflow-hidden transform transition-[transform,opacity] duration-500 ease-out will-change-transform ${
            shown
              ? "translate-x-0 opacity-100 scale-100"
              : "translate-x-[120%] opacity-0 scale-95"
          }`}
        >
          <div className="relative px-6 pt-6 pb-3">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg bg-neutral-100 hover:bg-neutral-200 hover:scale-110 active:scale-90 transition-all duration-150 text-neutral-600 border border-neutral-200"
              aria-label="Đóng"
              title="Đóng"
            >
              <X weight="bold" size={15} />
            </button>

            <div className="flex items-center gap-2.5 mb-2 pr-6">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gold-100 text-gold-700 shrink-0">
                <Briefcase weight="fill" size={20} />
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-neutral-900 tracking-wide leading-tight">
                Đăng ký ứng tuyển
              </h3>
            </div>
            
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-medium">
              Thông tin bạn cung cấp giúp chúng tôi liên hệ hỗ trợ bạn sớm nhất.
            </p>
          </div>

          <div className="px-6 pb-6">
            {submitted ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-full bg-gold-50 mx-auto flex items-center justify-center mb-3 animate-[applySuccessPop_0.4s_ease-out] border border-gold-200">
                  <Check weight="bold" size={24} className="text-gold-600" />
                </div>
                <h4 className="text-base font-extrabold text-neutral-900 mb-1">
                  Gửi thành công!
                </h4>
                <p className="text-xs sm:text-sm text-neutral-600 mb-4 font-medium">
                  Cảm ơn bạn. Chúng tôi sẽ phản hồi sớm nhất.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 bg-neutral-100 hover:bg-neutral-200 hover:scale-105 active:scale-95 transition-all duration-150 text-neutral-700 border border-neutral-200 font-bold rounded-xl text-xs sm:text-sm"
                >
                  Đóng
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="apply-fullName" className={labelClass}>
                    Họ và tên
                  </label>
                  <input
                    id="apply-fullName"
                    name="fullName"
                    autoComplete="name"
                    className={inputClass}
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        fullName: e.target.value,
                      }))
                    }
                    placeholder="Nguyễn Văn A"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="apply-phone" className={labelClass}>
                    Số điện thoại
                  </label>
                  <input
                    id="apply-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    className={inputClass}
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="09xx xxx xxx"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="apply-email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="apply-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className={inputClass}
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="ban@email.com"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={!isValid || sending}
                  className="w-full py-3 rounded-lg font-extrabold text-sm sm:text-base uppercase tracking-wider transition-all duration-200 disabled:opacity-50 bg-gradient-to-r from-gold-500 to-gold-600 text-white hover:from-gold-600 hover:to-gold-700 shadow-md shadow-gold-500/20 active:scale-[0.99] flex items-center justify-center gap-2 mt-2"
                >
                  {sending ? (
                    <>
                      <CircleNotch
                        className="animate-spin motion-reduce:animate-none"
                        size={18}
                      />
                      Đang gửi...
                    </>
                  ) : (
                    "Gửi thông tin"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes applySuccessPop {
          0% {
            transform: scale(0.4);
            opacity: 0;
          }
          60% {
            transform: scale(1.1);
            opacity: 1;
          }
          100% {
            transform: scale(1);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          * {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
