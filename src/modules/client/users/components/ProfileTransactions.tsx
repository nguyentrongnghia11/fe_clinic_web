"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  MapPin,
  Calendar,
  Building2,
  Search,
  Receipt,
  RotateCcw,
} from "lucide-react";
import { UserService } from "../services/user.service";
import { toast } from "react-hot-toast";

interface Transaction {
  id: string;
  orderCode?: string;
  title: string;
  serviceType: string;
  branchName: string;
  amount: number;
  paymentMethod?: string;
  status: "pending" | "approved" | "rejected" | "refunded" | "paid";
  createdAt: string;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string; bg: string; border: string }
> = {
  pending: {
    label: "Chờ thanh toán",
    icon: Clock,
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  approved: {
    label: "Đã thanh toán",
    icon: CheckCircle2,
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  paid: {
    label: "Đã thanh toán",
    icon: CheckCircle2,
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  rejected: {
    label: "Đã hủy",
    icon: XCircle,
    color: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
  },
  refunded: {
    label: "Đã hoàn tiền",
    icon: RotateCcw,
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
  },
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
};

const formatDate = (date: string) => {
  try {
    return new Date(date).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return date;
  }
};

const TransactionCard = ({ transaction, index }: { transaction: Transaction; index: number }) => {
  const normStatus = transaction.status === "paid" ? "approved" : transaction.status;
  const statusConfig = STATUS_CONFIG[normStatus] || STATUS_CONFIG.pending;
  const StatusIcon = statusConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
            {transaction.serviceType || "Dịch vụ phòng khám"}
          </span>
          <span className="font-mono text-xs text-slate-400">
            #{transaction.orderCode || transaction.id}
          </span>
        </div>

        <span
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold border ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border}`}
        >
          <StatusIcon className="w-3.5 h-3.5" />
          <span>{statusConfig.label}</span>
        </span>
      </div>

      <div className="mt-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0 flex-1">
          <h3 className="font-bold text-base text-slate-900 line-clamp-2">
            {transaction.title}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{transaction.branchName || "VitaCare Clinic"}</span>
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{formatDate(transaction.createdAt)}</span>
            </span>
            {transaction.paymentMethod && (
              <span className="flex items-center gap-1 text-slate-600 font-medium">
                <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{transaction.paymentMethod}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between md:flex-col md:items-end md:justify-center border-t border-slate-100 pt-3 md:border-t-0 md:pt-0 shrink-0">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 md:text-right">Số tiền</p>
            <p className="text-base sm:text-lg font-bold text-emerald-800">
              {formatPrice(transaction.amount)}
            </p>
          </div>
          <Link
            href="/profile/appointments"
            className="mt-1 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>Xem lịch khám</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

const EmptyState = () => (
  <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300 p-8">
    <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4 border border-emerald-100 text-emerald-700">
      <Receipt className="w-8 h-8" />
    </div>
    <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1">Chưa có giao dịch thanh toán nào</h3>
    <p className="text-slate-500 text-xs sm:text-sm mb-6 max-w-sm mx-auto leading-relaxed">
      Các hóa đơn và giao dịch thanh toán đặt lịch khám sẽ tự động hiển thị tại đây.
    </p>
    <Link
      href="/dat-lich"
      className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-emerald-800 transition-colors shadow-xs"
    >
      <CreditCard className="w-4 h-4" />
      <span>Đặt lịch khám ngay</span>
    </Link>
  </div>
);

const LoadingSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-1/3 mb-3" />
        <div className="h-6 bg-slate-200 rounded w-2/3 mb-2" />
        <div className="h-4 bg-slate-200 rounded w-1/2" />
      </div>
    ))}
  </div>
);

export const ProfileTransactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchTransactions();
  }, [statusFilter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 50 };
      if (statusFilter !== "all") {
        params.status = statusFilter;
      }
      const response = await UserService.getUserTransactions<Transaction>(params);
      if (response && Array.isArray((response as any).data)) {
        setTransactions((response as any).data);
      } else {
        throw new Error("No data");
      }
    } catch {
      // Mock data for clinic booking transactions
      setTransactions([
        {
          id: "ORD-9281",
          orderCode: "VC-2026-09281",
          title: "Gói khám sức khỏe tổng quát định kỳ Gold (Người lớn)",
          serviceType: "Gói khám sức khỏe",
          branchName: "VitaCare Chi nhánh Quận 1, TP.HCM",
          amount: 2500000,
          paymentMethod: "PayOS (VietQR)",
          status: "approved",
          createdAt: "2026-09-20",
        },
        {
          id: "ORD-8712",
          orderCode: "VC-2026-08712",
          title: "Khám chuyên khoa Tim mạch can thiệp - BS.CKII Nguyễn Văn An",
          serviceType: "Khám chuyên khoa",
          branchName: "VitaCare Chi nhánh Cầu Giấy, Hà Nội",
          amount: 350000,
          paymentMethod: "PayOS (VietQR)",
          status: "pending",
          createdAt: "2026-09-22",
        },
        {
          id: "ORD-7162",
          orderCode: "VC-2026-07162",
          title: "Tư vấn dinh dưỡng & Tầm soát tiểu đường thai kỳ",
          serviceType: "Tư vấn từ xa",
          branchName: "VitaCare Telehealth 1:1",
          amount: 200000,
          paymentMethod: "PayOS (VietQR)",
          status: "approved",
          createdAt: "2026-09-15",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      (t.orderCode && t.orderCode.toLowerCase().includes(q)) ||
      (t.branchName && t.branchName.toLowerCase().includes(q))
    );
  });

  const statusCounts = {
    all: transactions.length,
    pending: transactions.filter((t) => t.status === "pending").length,
    approved: transactions.filter((t) => t.status === "approved" || t.status === "paid").length,
    refunded: transactions.filter((t) => t.status === "refunded").length,
  };

  return (
    <div className="max-w-4xl mx-auto px-1 sm:px-0">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Link
          href="/profile"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-emerald-700 hover:underline mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Hồ sơ cá nhân</span>
        </Link>

        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Lịch sử thanh toán</h1>
            <p className="text-slate-500 text-xs sm:text-sm">Quản lý các hóa đơn và giao dịch đặt khám của bạn</p>
          </div>
        </div>

        {/* Stats Filter Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-6">
          {[
            { key: "all", label: "Tất cả giao dịch" },
            { key: "pending", label: "Chờ thanh toán" },
            { key: "approved", label: "Đã thanh toán" },
            { key: "refunded", label: "Đã hoàn tiền" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                statusFilter === key
                  ? "border-emerald-600 bg-emerald-50/70 shadow-2xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <p className="text-xl sm:text-2xl font-bold text-slate-900">
                {statusCounts[key as keyof typeof statusCounts] || 0}
              </p>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">{label}</p>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên dịch vụ, mã đơn hàng, chi nhánh..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-2xs"
          />
        </div>

        {/* Transactions List */}
        {loading ? (
          <LoadingSkeleton />
        ) : filteredTransactions.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3.5">
            {filteredTransactions.map((transaction, index) => (
              <TransactionCard
                key={transaction.id}
                transaction={transaction}
                index={index}
              />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
