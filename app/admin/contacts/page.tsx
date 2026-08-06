"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AdminContactsService,
  ContactRow,
  ContactStatus,
} from "@/modules/admin/contacts/services/admin-contacts.service";

const STATUS_LABEL: Record<ContactStatus, string> = {
  pending: "Chờ trả lời",
  responded: "Đã trả lời",
};

export default function ContactsAdminPage() {
  const [params, setParams] = useState({
    status: undefined as ContactStatus | undefined,
    q: "",
    page: 1,
    limit: 10,
  });

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<ContactRow[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Reply modal state
  const [replyModal, setReplyModal] = useState<{
    open: boolean;
    contact: ContactRow | null;
    replyText: string;
    sending: boolean;
  }>({ open: false, contact: null, replyText: "", sending: false });

  const [toast, setToast] = useState<{
    show: boolean;
    type: "success" | "error";
    message: string;
  }>({ show: false, type: "success", message: "" });

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 2500);
  };

  const canUsePagination = totalPages > 0;

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await AdminContactsService.list({
        status: params.status,
        q: params.q?.trim() || undefined,
        page: params.page,
        limit: params.limit,
      });
      setRows(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 0);
    } catch (e) {
      console.error(e);
      showToast("error", "Không thể tải danh sách liên hệ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.status, params.q, params.page, params.limit]);

  const openReplyModal = (contact: ContactRow) => {
    setReplyModal({
      open: true,
      contact,
      replyText: contact.adminReply || "",
      sending: false,
    });
  };

  const handleSendReply = async () => {
    const contact = replyModal.contact;
    if (!contact || !replyModal.replyText.trim()) return;

    const id = contact.id || contact._id;
    if (!id) return;

    setReplyModal((prev) => ({ ...prev, sending: true }));
    try {
      await AdminContactsService.reply(id, replyModal.replyText.trim());
      showToast("success", "Đã gửi phản hồi thành công!");
      setReplyModal({
        open: false,
        contact: null,
        replyText: "",
        sending: false,
      });
      await fetchData();
    } catch (e) {
      console.error(e);
      showToast("error", "Gửi phản hồi thất bại");
      setReplyModal((prev) => ({ ...prev, sending: false }));
    }
  };

  const statusFilterValue = params.status ?? "";

  const pageNumbers = useMemo(() => {
    if (!canUsePagination) return [];
    const pages: number[] = [];
    const start = Math.max(1, params.page - 2);
    const end = Math.min(totalPages, params.page + 2);
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  }, [canUsePagination, params.page, totalPages]);

  return (
    <div className="p-4">
      {toast.show && (
        <div
          className={`fixed top-6 right-6 z-50 px-4 py-3 rounded shadow-lg text-white transition-all ${
            toast.type === "success" ? "bg-green-500" : "bg-red-500"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Liên hệ tư vấn</h1>
          <div className="text-sm text-neutral-500">{total} kết quả</div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-neutral-700">
                Trạng thái
              </label>
              <select
                className="border border-neutral-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand/30"
                value={statusFilterValue}
                onChange={(e) => {
                  const v = e.target.value as ContactStatus | "";
                  setParams((p) => ({
                    ...p,
                    status: v === "" ? undefined : v,
                    page: 1,
                  }));
                }}
              >
                <option value="">Tất cả</option>
                <option value="pending">{STATUS_LABEL.pending}</option>
                <option value="responded">{STATUS_LABEL.responded}</option>
              </select>
            </div>

            <div className="flex flex-col gap-2 flex-1 min-w-[220px]">
              <label className="text-sm font-medium text-neutral-700">
                Tìm kiếm
              </label>
              <input
                className="border border-neutral-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-brand/30"
                placeholder="Tên / Email / SĐT"
                value={params.q}
                onChange={(e) =>
                  setParams((p) => ({ ...p, q: e.target.value, page: 1 }))
                }
              />
            </div>

            <button
              className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition"
              onClick={() =>
                setParams({
                  status: undefined,
                  q: "",
                  page: 1,
                  limit: params.limit,
                })
              }
            >
              Reset
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Họ tên
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Email
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    SĐT
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Chủ đề
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Nội dung
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Trạng thái
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Ngày gửi
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-6 text-center text-neutral-500"
                    >
                      Đang tải...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-6 text-center text-neutral-500"
                    >
                      Không có dữ liệu
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => {
                    const id = r.id || r._id;
                    const createdAt = r.createdAt
                      ? new Date(r.createdAt).toLocaleString("vi-VN")
                      : "";
                    const status = (r.status || "pending") as ContactStatus;

                    const pillColor =
                      status === "responded"
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-amber-50 text-amber-800 border-amber-200";

                    return (
                      <tr key={id} className="border-b border-neutral-200">
                        <td className="px-4 py-3 font-medium text-neutral-800">
                          {r.fullName}
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {r.email}
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {r.phone}
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {r.subject || "-"}
                        </td>
                        <td className="px-4 py-3 text-neutral-600 max-w-[200px]">
                          <p className="truncate" title={r.message}>
                            {r.message}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold ${pillColor}`}
                          >
                            {STATUS_LABEL[status] ?? status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {createdAt}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => openReplyModal(r)}
                            className="px-3 py-1.5 bg-brand text-white rounded-lg text-xs font-semibold hover:opacity-90 transition"
                          >
                            {r.adminReply ? "Xem/Sửa phản hồi" : "Trả lời"}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-neutral-500">
            Trang{" "}
            <span className="font-semibold text-neutral-800">
              {params.page}
            </span>{" "}
            / {totalPages || 1}
          </div>
          <div className="flex items-center gap-2">
            <button
              className="px-3 py-2 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
              disabled={params.page <= 1}
              onClick={() =>
                setParams((p) => ({ ...p, page: Math.max(1, p.page - 1) }))
              }
            >
              Prev
            </button>
            {pageNumbers.map((p) => (
              <button
                key={p}
                className={`px-3 py-2 rounded-lg border text-sm transition ${
                  p === params.page
                    ? "bg-brand text-white border-brand"
                    : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                }`}
                onClick={() => setParams((sp) => ({ ...sp, page: p }))}
              >
                {p}
              </button>
            ))}
            <button
              className="px-3 py-2 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
              disabled={!canUsePagination || params.page >= totalPages}
              onClick={() =>
                setParams((p) => ({
                  ...p,
                  page: Math.min(totalPages, p.page + 1),
                }))
              }
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Reply Modal */}
      {replyModal.open && replyModal.contact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
            <div className="p-5 border-b border-neutral-100">
              <h3 className="text-lg font-bold text-neutral-800">
                Phản hồi khách hàng
              </h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-neutral-50 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-neutral-500">
                    Tên:
                  </span>
                  <span className="text-sm font-medium text-neutral-800">
                    {replyModal.contact.fullName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-neutral-500">
                    Email:
                  </span>
                  <span className="text-sm text-neutral-600">
                    {replyModal.contact.email}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-neutral-500">
                    Chủ đề:
                  </span>
                  <span className="text-sm text-neutral-600">
                    {replyModal.contact.subject || "Không có"}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-neutral-500 block mb-1">
                    Nội dung:
                  </span>
                  <p className="text-sm text-neutral-600 bg-white rounded-lg p-3 border border-neutral-100">
                    {replyModal.contact.message}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Phản hồi của bạn <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 resize-none"
                  rows={4}
                  placeholder="Nhập nội dung phản hồi..."
                  value={replyModal.replyText}
                  onChange={(e) =>
                    setReplyModal((prev) => ({
                      ...prev,
                      replyText: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="p-5 border-t border-neutral-100 flex items-center justify-end gap-3">
              <button
                onClick={() =>
                  setReplyModal({
                    open: false,
                    contact: null,
                    replyText: "",
                    sending: false,
                  })
                }
                className="px-4 py-2 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-50 transition text-sm"
              >
                Hủy
              </button>
              <button
                onClick={handleSendReply}
                disabled={!replyModal.replyText.trim() || replyModal.sending}
                className="px-4 py-2 rounded-lg bg-brand text-white hover:opacity-90 transition text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
              >
                {replyModal.sending ? (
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
                  "Gửi phản hồi"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
