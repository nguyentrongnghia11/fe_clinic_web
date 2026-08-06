"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { FaEye, FaTrash, FaSearch } from "react-icons/fa";
import { useConsignments } from "../hooks/useConsignments";
import {
  Consignment,
  ConsignmentStatus,
  DEMAND_LABELS,
  STATUS_LABELS,
  STATUS_STYLES,
} from "../models/consignment.model";

const STATUS_TABS: { value: ConsignmentStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "new", label: "Mới" },
  { value: "processing", label: "Đang xử lý" },
  { value: "done", label: "Hoàn thành" },
];

const formatPrice = (price?: number) =>
  price ? new Intl.NumberFormat("vi-VN").format(price) + " đ" : "—";

const formatDate = (value: string) =>
  new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function ConsignmentList() {
  const {
    consignmentsQuery,
    updateMutation,
    deleteMutation,
    page,
    setPage,
    status,
    setStatus,
    search,
    setSearch,
    pageSize,
  } = useConsignments();

  const [searchInput, setSearchInput] = useState("");
  const [selected, setSelected] = useState<Consignment | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const data = consignmentsQuery.data;
  const items: Consignment[] = data?.items || [];
  const total = data?.total || 0;
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusChange = async (item: Consignment, newStatus: ConsignmentStatus) => {
    if (item.status === newStatus) return;
    try {
      await updateMutation.mutateAsync({ id: item._id, dto: { status: newStatus } });
      toast.success("Cập nhật trạng thái thành công");
    } catch {
      toast.error("Có lỗi xảy ra khi cập nhật trạng thái");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa yêu cầu ký gửi này?")) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Xóa yêu cầu ký gửi thành công");
      if (selected?._id === id) setSelected(null);
    } catch {
      toast.error("Có lỗi xảy ra khi xóa");
    }
  };

  const openDetail = (item: Consignment) => {
    setSelected(item);
    setNoteDraft(item.note || "");
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    try {
      await updateMutation.mutateAsync({ id: selected._id, dto: { note: noteDraft } });
      toast.success("Lưu ghi chú thành công");
      setSelected(null);
    } catch {
      toast.error("Có lỗi xảy ra khi lưu ghi chú");
    }
  };

  return (
    <div className="p-4 md:p-6">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-neutral-800">Ký gửi nhà đất</h1>
          <p className="text-sm text-neutral-500">
            Quản lý yêu cầu ký gửi từ khách hàng ({total} yêu cầu)
          </p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên, SĐT, email..."
              className="admin-input pl-9 w-64"
            />
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-xs" />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-brand text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity"
          >
            Tìm
          </button>
        </form>
      </div>

      {/* ── Status tabs ── */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              status === tab.value
                ? "bg-brand text-white"
                : "bg-neutral-100 text-neutral-600 hover:bg-green-50 hover:text-brand"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-neutral-400 uppercase tracking-wider border-b border-neutral-100">
              <th className="px-4 py-3 font-semibold">Khách hàng</th>
              <th className="px-4 py-3 font-semibold">Nhu cầu</th>
              <th className="px-4 py-3 font-semibold">Loại hình</th>
              <th className="px-4 py-3 font-semibold">Giá</th>
              <th className="px-4 py-3 font-semibold">Khu vực</th>
              <th className="px-4 py-3 font-semibold">Ngày gửi</th>
              <th className="px-4 py-3 font-semibold">Trạng thái</th>
              <th className="px-4 py-3 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {consignmentsQuery.isLoading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-neutral-400">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-neutral-400">
                  Chưa có yêu cầu ký gửi nào
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="border-b border-neutral-50 hover:bg-neutral-50/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-neutral-800">{item.fullName}</p>
                    <p className="text-xs text-neutral-500">{item.phone}</p>
                    <p className="text-xs text-neutral-400">{item.email}</p>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{DEMAND_LABELS[item.demand]}</td>
                  <td className="px-4 py-3 text-neutral-600">{item.propertyType}</td>
                  <td className="px-4 py-3 text-neutral-600 whitespace-nowrap">{formatPrice(item.price)}</td>
                  <td className="px-4 py-3 text-neutral-600 max-w-[200px] truncate" title={item.address}>
                    {item.address}
                  </td>
                  <td className="px-4 py-3 text-neutral-500 whitespace-nowrap text-xs">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item, e.target.value as ConsignmentStatus)}
                      className={`text-xs font-semibold rounded-full px-2.5 py-1 border-0 cursor-pointer ${STATUS_STYLES[item.status]}`}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openDetail(item)}
                        title="Xem chi tiết"
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                      >
                        <FaEye className="text-xs" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        title="Xóa"
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1.5 rounded-lg text-sm bg-neutral-100 text-neutral-600 disabled:opacity-40 hover:bg-green-50"
          >
            Trước
          </button>
          <span className="text-sm text-neutral-500">
            Trang {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1.5 rounded-lg text-sm bg-neutral-100 text-neutral-600 disabled:opacity-40 hover:bg-green-50"
          >
            Sau
          </button>
        </div>
      )}

      {/* ── Detail modal ── */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <h3 className="font-bold text-neutral-800">Chi tiết yêu cầu ký gửi</h3>
              <button
                onClick={() => setSelected(null)}
                className="text-neutral-400 hover:text-neutral-600 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="px-6 py-4 space-y-3 text-sm">
              {[
                ["Họ và tên", selected.fullName],
                ["Số điện thoại", selected.phone],
                ["Email", selected.email],
                ["Nhu cầu", DEMAND_LABELS[selected.demand]],
                ["Loại hình", selected.propertyType],
                ["Giá", formatPrice(selected.price)],
                ["Mặt tiền", selected.frontage ? `${selected.frontage} m` : "—"],
                ["Hướng nhà", selected.direction || "—"],
                ["Số tầng", selected.floors ?? "—"],
                ["Số phòng", selected.rooms ?? "—"],
                ["Địa chỉ/Khu vực", selected.address],
                ["Ngày gửi", formatDate(selected.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <span className="w-32 shrink-0 text-neutral-400 font-medium">{label}</span>
                  <span className="text-neutral-700">{value}</span>
                </div>
              ))}
              <div className="flex gap-3">
                <span className="w-32 shrink-0 text-neutral-400 font-medium">Nội dung</span>
                <span className="text-neutral-700 whitespace-pre-wrap">
                  {selected.content || "Không có"}
                </span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5 mt-2">
                  Ghi chú nội bộ
                </label>
                <textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  rows={3}
                  placeholder="Ghi chú cho đội ngũ xử lý..."
                  className="admin-input resize-y"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-6 py-4 border-t border-neutral-100">
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-colors"
              >
                Đóng
              </button>
              <button
                onClick={handleSaveNote}
                disabled={updateMutation.isPending}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-brand text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {updateMutation.isPending ? "Đang lưu..." : "Lưu ghi chú"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
