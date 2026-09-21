"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaFilePdf,
} from "react-icons/fa";

type ApplicationItem = {
  id?: string;
  _id?: string;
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

export function MyApplications() {
  const [items, setItems] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { ApplicantService } =
          await import("../../contacts/services/applicant.service");
        const res = await ApplicantService.getMyApplications();
        if (!active) return;
        setItems(res?.items || []);
      } catch {
        if (active) setError("Không thể tải hồ sơ ứng tuyển");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6"
    >
      <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center">
          <FaFilePdf className="text-gold-500" size={18} />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Hồ sơ ứng tuyển</h3>
          <p className="text-xs text-gray-400">
            Các hồ sơ bạn đã nộp và trạng thái xử lý
          </p>
        </div>
      </div>

      <div className="p-6">
        {loading ? (
          <p className="text-sm text-gray-400">Đang tải...</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-500">
            Bạn chưa có hồ sơ ứng tuyển nào.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((it, idx) => {
              const meta = STATUS_META[it.status || "pending"];
              return (
                <div
                  key={it.id || it._id || idx}
                  className="rounded-lg border border-gray-100 bg-gray-50/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {it.position || "Vị trí ứng tuyển"}
                      </p>
                      {it.note && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          {it.note}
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

                  <p className="mt-2 text-xs leading-relaxed text-gray-500 font-bold">
                    Phản hồi từ nhà tuyển dụng: {meta.message}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                    {it.createdAt && (
                      <span>
                        Ngày nộp:{" "}
                        {new Date(it.createdAt).toLocaleString("vi-VN")}
                      </span>
                    )}
                    {it.cvUrl && (
                      <a
                        href={it.cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-gold-600 hover:text-gold-700 font-medium"
                      >
                        <FaFilePdf size={12} /> Xem CV
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
