"use client";

import { useState } from "react";
import {
  FaSearch,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
} from "react-icons/fa";

type LookupItem = {
  id?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  status?: "pending" | "accepted" | "rejected";
  position?: string;
  note?: string;
  cvUrl?: string;
  createdAt?: string | null;
};

const STATUS_META: Record<
  string,
  { label: string; color: string; icon: React.ReactNode; message: string }
> = {
  pending: {
    label: "Đang chờ xử lý",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: <FaClock className="text-amber-600" />,
    message: "Hồ sơ của bạn đang được xem xét. Chúng tôi sẽ sớm liên hệ.",
  },
  accepted: {
    label: "Đã trúng tuyển",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: <FaCheckCircle className="text-green-600" />,
    message:
      "Chúc mừng bạn đã trúng tuyển! Chúng tôi sẽ sớm gửi email hướng dẫn chi tiết cho bạn.",
  },
  rejected: {
    label: "Chưa đạt",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: <FaTimesCircle className="text-red-600" />,
    message:
      "Rất tiếc, hồ sơ của bạn chưa phù hợp lần này. Mong bạn sẽ đồng hành cùng chúng tôi ở những cơ hội sau.",
  },
};

export function RecruitmentStatusLookup() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<LookupItem[]>([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = phone.trim();
    if (!p) {
      setError("Vui lòng nhập số điện thoại");
      return;
    }
    setLoading(true);
    setError("");
    setSearched(false);
    try {
      const { ApplicantService } =
        await import("../../contacts/services/applicant.service");
      const res = await ApplicantService.checkStatusByPhone(p);
      setItems(res?.items || []);
      setSearched(true);
    } catch {
      setError("Không thể tra cứu, vui lòng thử lại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-charcoal-900/10 bg-white/70 p-6 shadow-xl shadow-charcoal-900/10 backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold-500/15 text-gold-400">
          <FaSearch className="text-lg" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-charcoal-900">
            Tra cứu kết quả ứng tuyển
          </h3>
          <p className="text-sm text-charcoal-900/55">
            Nhập số điện thoại đã đăng ký để xem tình trạng hồ sơ
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0912345678"
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-charcoal-900 placeholder:text-charcoal-900/30 focus:outline-none focus:border-gold-400 focus:bg-white/10 transition-all"
        />
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 px-5 py-3 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 disabled:opacity-60 text-charcoal-900 font-bold rounded-lg shadow-lg shadow-gold-500/30 transition-all"
        >
          {loading ? "..." : "Tra cứu"}
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

      {searched && !loading && (
        <div className="mt-4 space-y-3">
          {items.length === 0 ? (
            <p className="text-sm text-charcoal-900/55">
              Không tìm thấy hồ sơ ứng tuyển nào với số điện thoại này.
            </p>
          ) : (
            items.map((it, idx) => {
              const meta = STATUS_META[it.status || "pending"];
              return (
                <div
                  key={it.id || idx}
                  className="rounded-lg border border-charcoal-900/10 bg-white/60 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-charcoal-900">
                        {it.fullName || "Ứng viên"}
                      </p>
                      {it.position && (
                        <p className="text-sm text-charcoal-900/55">
                          Vị trí: {it.position}
                        </p>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${meta.color}`}
                    >
                      {meta.icon}
                      {meta.label}
                    </span>
                  </div>
                  {it.createdAt && (
                    <p className="mt-2 text-xs text-charcoal-900/45">
                      Ngày nộp: {new Date(it.createdAt).toLocaleString("vi-VN")}
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-charcoal-900/65">
                    {meta.message}
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
