"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { aboutService } from "../services/about.service";

export const ContactSection = () => {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setStatus("idle");

    try {
      await aboutService.submitContact({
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
