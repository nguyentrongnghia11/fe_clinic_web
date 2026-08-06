"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AdminApplicantsService,
  ApplicantRow,
  ApplicantStatus,
} from "@/modules/admin/applicants/services/admin-applicants.service";

type Params = {
  status?: ApplicantStatus;
  q?: string;
  page: number;
  limit: number;
};

const STATUS_LABEL: Record<ApplicantStatus, string> = {
  pending: "Chờ xử lý",
  accepted: "Đã trúng tuyển",
  rejected: "Từ chối",
};

export default function ApplicantsAdminPage() {
  const [params, setParams] = useState<Params>({
    status: undefined,
    q: "",
    page: 1,
    limit: 10,
  });

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<ApplicantRow[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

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
      const res = await AdminApplicantsService.list({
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
      showToast("error", "Không thể tải danh sách applicants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.status, params.q, params.page, params.limit]);

  const updateStatus = async (id: string, status: ApplicantStatus) => {
    try {
      await AdminApplicantsService.updateStatus(id, { status });
      showToast("success", "Cập nhật trạng thái thành công");
      await fetchData();
    } catch (e) {
      console.error(e);
      showToast("error", "Cập nhật thất bại");
    }
  };

  const sendEmail = async (id: string) => {
    try {
      await AdminApplicantsService.sendEmail(id);
      showToast("success", "Đã gửi email thông báo kết quả");
    } catch (e) {
      console.error(e);
      showToast("error", "Gửi email thất bại");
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
          <h1 className="text-2xl font-bold">Tuyển dụng (Applicants)</h1>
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
                  const v = e.target.value as ApplicantStatus | "";
                  setParams((p) => ({
                    ...p,
                    status: v === "" ? undefined : v,
                    page: 1,
                  }));
                }}
              >
                <option value="">Tất cả</option>
                <option value="pending">{STATUS_LABEL.pending}</option>
                <option value="accepted">{STATUS_LABEL.accepted}</option>
                <option value="rejected">{STATUS_LABEL.rejected}</option>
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

          {/* Limit */}
          <div className="mt-4 flex items-center gap-3">
            <div className="text-sm font-medium text-neutral-700">Số dòng</div>
            <select
              className="border border-neutral-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand/30"
              value={params.limit}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  limit: Number(e.target.value),
                  page: 1,
                }))
              }
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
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
                    Nguồn
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Vị trí ứng tuyển
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Ghi chú
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    CV
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Trạng thái
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-neutral-700">
                    Ngày tạo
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
                      colSpan={10}
                      className="px-4 py-6 text-center text-neutral-500"
                    >
                      Đang tải...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-6 text-center text-neutral-500"
                    >
                      Không có dữ liệu
                    </td>
                  </tr>
                ) : (
                  rows.map((r: ApplicantRow) => {
                    const id = r.id || r._id;
                    const createdAt = r.createdAt
                      ? new Date(r.createdAt).toLocaleString("vi-VN")
                      : "";
                    const status = (r.status || "pending") as ApplicantStatus;

                    const pillColor =
                      status === "accepted"
                        ? "bg-green-50 text-green-700 border-green-200"
                        : status === "rejected"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-amber-50 text-amber-800 border-amber-200";

                    return (
                      <tr
                        key={id || `${r.phone}-${r.fullName}`}
                        className="border-b border-neutral-200"
                      >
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
                          {r.source || "-"}
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {r.position || "-"}
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {r.note || "-"}
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {r.cvUrl ? (
                            <a
                              href={r.cvUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-brand underline underline-offset-2 hover:opacity-80"
                            >
                              Xem CV
                            </a>
                          ) : (
                            "-"
                          )}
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
                          <div className="flex flex-wrap gap-2">
                            <select
                              className="border border-neutral-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand/30"
                              value={status}
                              onChange={(e) => {
                                const next = e.target.value as ApplicantStatus;
                                if (!id) return;
                                updateStatus(id, next);
                              }}
                            >
                              <option value="pending">
                                {STATUS_LABEL.pending}
                              </option>
                              <option value="accepted">
                                {STATUS_LABEL.accepted}
                              </option>
                              <option value="rejected">
                                {STATUS_LABEL.rejected}
                              </option>
                            </select>
                            <button
                              type="button"
                              onClick={() => id && sendEmail(id)}
                              className="px-3 py-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition text-xs font-medium"
                              title="Gửi email thông báo kết quả"
                            >
                              Gửi email
                            </button>
                          </div>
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
    </div>
  );
}
