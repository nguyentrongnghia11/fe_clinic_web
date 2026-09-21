"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CaretLeft,
  Article,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  MapPin,
  CurrencyDollar,
  CalendarBlank,
  Buildings,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { UserService } from "../services/user.service";
import { toast } from "react-hot-toast";

interface Transaction {
  id: string;
  title: string;
  propertyType: string;
  address: string;
  price: number;
  status: "pending" | "approved" | "rejected" | "sold";
  createdAt: string;
  thumbnail?: string;
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  pending: { label: "Chờ duyệt", icon: Clock, color: "text-yellow-600", bg: "bg-yellow-100" },
  approved: { label: "Đã duyệt", icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
  rejected: { label: "Từ chối", icon: XCircle, color: "text-red-600", bg: "bg-red-100" },
  sold: { label: "Đã giao dịch", icon: CheckCircle, color: "text-blue-600", bg: "bg-blue-100" },
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const PropertyCard = ({ transaction, index }: { transaction: Transaction; index: number }) => {
  const statusConfig = STATUS_CONFIG[transaction.status] || STATUS_CONFIG.pending;
  const StatusIcon = statusConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-lg border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="flex flex-col sm:flex-row">
        {/* Thumbnail */}
        <div className="sm:w-48 h-32 sm:h-auto shrink-0">
          {transaction.thumbnail ? (
            <Image
              src={transaction.thumbnail}
              alt={transaction.title}
              width={192}
              height={120}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[120px] bg-gray-100 flex items-center justify-center">
              <Buildings size={40} className="text-gray-300" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="font-semibold text-gray-900 line-clamp-1 flex-1">
              {transaction.title}
            </h3>
            <span className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
              <StatusIcon weight="fill" size={12} />
              {statusConfig.label}
            </span>
          </div>

          <div className="space-y-1.5 mb-3">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <MapPin size={14} className="text-gray-400 shrink-0" />
              <span className="line-clamp-1">{transaction.address}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <CurrencyDollar size={14} className="text-gray-400 shrink-0" />
              <span className="font-semibold text-gold-600">{formatPrice(transaction.price)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <CalendarBlank size={14} className="text-gray-400 shrink-0" />
              <span>Đăng ngày {formatDate(transaction.createdAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/property/${transaction.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gold-50 text-gold-600 rounded-lg text-xs font-medium hover:bg-gold-100 transition-colors"
            >
              <Eye size={14} />
              Xem chi tiết
            </Link>
            <Link
              href={`/property/${transaction.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors"
            >
              <Article size={14} />
              Chỉnh sửa
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const EmptyState = () => (
  <div className="text-center py-16">
    <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
      <Article size={40} className="text-gray-300" />
    </div>
    <h3 className="text-lg font-semibold text-gray-700 mb-2">Chưa có tin đăng nào</h3>
    <p className="text-gray-500 text-sm mb-6">Bắt đầu đăng tin bất động sản của bạn</p>
    <Link
      href="/post-property"
      className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-white rounded-lg font-semibold hover:bg-gold-600 transition-colors"
    >
      <Article weight="fill" size={18} />
      Đăng tin ngay
    </Link>
  </div>
);

const LoadingSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="bg-white rounded-lg border border-gray-100 overflow-hidden animate-pulse">
        <div className="flex">
          <div className="sm:w-48 h-32 bg-gray-200" />
          <div className="flex-1 p-4 space-y-3">
            <div className="h-5 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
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
      setTransactions(response.data || []);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      toast.error("Không thể tải lịch sử giao dịch");
      // Mock data for demo
      setTransactions([
        {
          id: "1",
          title: "Nhà phố mặt tiền Quận 9 - 4 tầng, 5PN",
          propertyType: "Nhà phố",
          address: "123 Đỗ Xuân Hợp, Quận 9, TP.HCM",
          price: 4500000000,
          status: "approved",
          createdAt: "2026-07-15",
          thumbnail: "",
        },
        {
          id: "2",
          title: "Căn hộ chung cư Quận 7 - 2PN, full nội thất",
          propertyType: "Căn hộ",
          address: "456 Nguyễn Thị Thập, Quận 7, TP.HCM",
          price: 2200000000,
          status: "pending",
          createdAt: "2026-07-20",
          thumbnail: "",
        },
        {
          id: "3",
          title: "Đất nền Bình Dương - 200m2, sổ đỏ chính chủ",
          propertyType: "Đất nền",
          address: "789 Đại lộ Bình Dương, Bình Dương",
          price: 1800000000,
          status: "sold",
          createdAt: "2026-06-10",
          thumbnail: "",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const statusCounts = {
    all: transactions.length,
    pending: transactions.filter((t) => t.status === "pending").length,
    approved: transactions.filter((t) => t.status === "approved").length,
    sold: transactions.filter((t) => t.status === "sold").length,
    rejected: transactions.filter((t) => t.status === "rejected").length,
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link
          href="/profile"
          className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gold-500 transition-colors mb-6"
        >
          <CaretLeft weight="bold" size={14} />
          Quay lại
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
            <Article weight="fill" className="text-purple-500" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Lịch sử giao dịch</h2>
            <p className="text-gray-500 text-sm">Quản lý các tin đăng của bạn</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { key: "all", label: "Tất cả" },
            { key: "pending", label: "Chờ duyệt" },
            { key: "approved", label: "Đã duyệt" },
            { key: "sold", label: "Đã giao dịch" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`p-3 rounded-lg border text-left transition-all ${
                statusFilter === key
                  ? "border-gold-400 bg-gold-50"
                  : "border-gray-100 bg-white hover:border-gray-200"
              }`}
            >
              <p className="text-2xl font-bold text-gray-900">{statusCounts[key as keyof typeof statusCounts]}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <MagnifyingGlass
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Tìm kiếm tin đăng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-400"
          />
        </div>

        {/* Transactions List */}
        {loading ? (
          <LoadingSkeleton />
        ) : filteredTransactions.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {filteredTransactions.map((transaction, index) => (
              <PropertyCard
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
