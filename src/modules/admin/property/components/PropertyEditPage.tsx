"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

import { useRouter } from "next/navigation";
import { AdminPropertyService } from "../services/admin-property.service";
import {
  PostVisibility,
  PropertyStatus,
  TransactionType,
  PropertyType,
  HouseDirection,
  LegalStatus,
} from "@/modules/client/property/models/property.model";

type EditPayload = {
  slug: string;
  title: string;
  price: number;
  area: number;
  address: string;
  ward: string;
  district: string;
  city: string;
  description?: string;

  /** Danh sách URL ảnh album */
  albumUrls?: string[];

  propertyStatus: PropertyStatus;
  visibility: PostVisibility;

  // Các trường khớp bộ lọc trang public
  transactionType?: TransactionType;
  propertyType?: PropertyType;
  direction?: HouseDirection;
  legalStatus?: LegalStatus;
};

const makeInitial = (slug: string): EditPayload => ({
  slug,
  title: "",
  price: 0,
  area: 0,
  address: "",
  ward: "",
  district: "",
  city: "",
  description: "",
  propertyStatus: PropertyStatus.PENDING,
  visibility: PostVisibility.DRAFT,
  transactionType: undefined,
  propertyType: undefined,
  direction: undefined,
  legalStatus: undefined,
});

export function PropertyEditPage({ slug }: { slug: string }) {
  const router = useRouter();
  const [payload, setPayload] = useState<EditPayload>(() => makeInitial(slug));

  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProperty() {
      setLoadingData(true);
      setLoadError(null);
      try {
        const data = await AdminPropertyService.getPropertyBySlug(slug);
        if (cancelled) return;
        setPayload({
          slug: data.slug ?? slug,
          title: data.title ?? "",
          price: data.price ?? 0,
          area: data.area ?? 0,
          address: data.address ?? "",
          ward: data.ward ?? "",
          district: data.district ?? "",
          city: data.city ?? "",
          description: data.description ?? "",
          albumUrls: data.albumUrls ?? [],
          propertyStatus: data.propertyStatus ?? PropertyStatus.PENDING,
          visibility: data.visibility ?? PostVisibility.DRAFT,
          transactionType: data.transactionType,
          propertyType: data.propertyType,
          direction: data.direction as HouseDirection | undefined,
          legalStatus: data.legalStatus,
        });
      } catch (e: unknown) {
        if (cancelled) return;
        const err = e as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        setLoadError(
          err?.response?.data?.message ||
            err?.message ||
            "Không thể tải dữ liệu bài đăng",
        );
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    }

    loadProperty();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const canSubmit = useMemo(() => {
    return (
      payload.slug.trim() &&
      payload.title.trim() &&
      payload.price >= 0 &&
      payload.area >= 0 &&
      payload.address.trim() &&
      payload.ward.trim() &&
      payload.district.trim() &&
      payload.city.trim()
    );
  }, [payload]);

  const onChange = <K extends keyof EditPayload>(
    key: K,
    value: EditPayload[K],
  ) => {
    setPayload((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = useCallback(async () => {
    setError(null);
    if (!canSubmit) {
      setError("Vui lòng điền đầy đủ các trường bắt buộc");
      return;
    }

    try {
      setSubmitting(true);
      const updatePayload = {
        title: payload.title,
        price: payload.price,
        area: payload.area,
        address: payload.address,
        ward: payload.ward,
        district: payload.district,
        city: payload.city,
        description: payload.description,
        albumUrls: payload.albumUrls,
        propertyStatus: payload.propertyStatus,
        visibility: payload.visibility,
        transactionType: payload.transactionType,
        propertyType: payload.propertyType,
        direction: payload.direction,
        legalStatus: payload.legalStatus,
      } as Parameters<typeof AdminPropertyService.updateProperty>[1];

      await AdminPropertyService.updateProperty(slug, updatePayload);
      router.push("/admin/property-posts");
    } catch (e: unknown) {
      const err = e as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        err?.response?.data?.message || err?.message || "Không thể cập nhật",
      );
    } finally {
      setSubmitting(false);
    }
  }, [canSubmit, payload, router, slug]);

  return (
    <div className="p-4 max-w-4xl">
      <h1 className="text-2xl font-bold mb-4">Sửa bất động sản</h1>

      {loadingData && (
        <div className="mb-4 rounded bg-green-50 border border-blue-200 text-green-700 p-3">
          Đang tải dữ liệu bài đăng...
        </div>
      )}

      {loadError && (
        <div className="mb-4 rounded bg-red-50 border border-red-200 text-red-700 p-3">
          {loadError}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded bg-red-50 border border-red-200 text-red-700 p-3">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-sm font-medium">Slug (read-only)</label>
          <input
            className="border rounded px-3 py-2 w-full bg-gray-50"
            value={payload.slug}
            readOnly
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-sm font-medium">
            Album URLs (mỗi URL 1 dòng)
          </label>
          <textarea
            className="border rounded px-3 py-2 min-h-[110px]"
            value={(payload.albumUrls || []).join("\n")}
            onChange={(e) =>
              setPayload((prev) => ({
                ...prev,
                albumUrls: e.target.value
                  .split(/\r?\n/)
                  .map((s) => s.trim())
                  .filter(Boolean),
              }))
            }
            placeholder="https://.../img1.jpg\nhttps://.../img2.jpg"
          />
          <p className="text-xs text-neutral-500">
            Bạn có thể paste nhiều link hình ảnh, mỗi dòng 1 URL.
          </p>
        </div>

        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-sm font-medium">Tiêu đề *</label>
          <input
            className="border rounded px-3 py-2 w-full"
            value={payload.title}
            onChange={(e) => onChange("title", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Giá *</label>
          <input
            type="number"
            className="border rounded px-3 py-2"
            value={payload.price}
            onChange={(e) => onChange("price", Number(e.target.value))}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Diện tích (m2) *</label>
          <input
            type="number"
            className="border rounded px-3 py-2"
            value={payload.area}
            onChange={(e) => onChange("area", Number(e.target.value))}
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-sm font-medium">Địa chỉ đầy đủ *</label>
          <input
            className="border rounded px-3 py-2 w-full"
            value={payload.address}
            onChange={(e) => onChange("address", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Phường/Xã *</label>
          <input
            className="border rounded px-3 py-2"
            value={payload.ward}
            onChange={(e) => onChange("ward", e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Quận/Huyện *</label>
          <input
            className="border rounded px-3 py-2"
            value={payload.district}
            onChange={(e) => onChange("district", e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-sm font-medium">Tỉnh/Thành phố *</label>
          <input
            className="border rounded px-3 py-2 w-full"
            value={payload.city}
            onChange={(e) => onChange("city", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-sm font-medium">Mô tả</label>
          <textarea
            className="border rounded px-3 py-2 min-h-[120px]"
            value={payload.description || ""}
            onChange={(e) => onChange("description", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Trạng thái bất động sản</label>
          <select
            className="border rounded px-3 py-2"
            value={payload.propertyStatus}
            onChange={(e) =>
              onChange("propertyStatus", e.target.value as PropertyStatus)
            }
          >
            {Object.values(PropertyStatus).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Trạng thái hiển thị</label>
          <select
            className="border rounded px-3 py-2"
            value={payload.visibility}
            onChange={(e) =>
              onChange("visibility", e.target.value as PostVisibility)
            }
          >
            {Object.values(PostVisibility).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Loại giao dịch</label>
          <select
            className="border rounded px-3 py-2"
            value={payload.transactionType || ""}
            onChange={(e) =>
              onChange(
                "transactionType",
                e.target.value
                  ? (e.target.value as TransactionType)
                  : undefined,
              )
            }
          >
            <option value="">-- Chọn loại giao dịch --</option>
            {Object.values(TransactionType).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Loại bất động sản</label>
          <select
            className="border rounded px-3 py-2"
            value={payload.propertyType || ""}
            onChange={(e) =>
              onChange(
                "propertyType",
                e.target.value ? (e.target.value as PropertyType) : undefined,
              )
            }
          >
            <option value="">-- Chọn loại bất động sản --</option>
            {Object.values(PropertyType).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Hướng nhà</label>
          <select
            className="border rounded px-3 py-2"
            value={payload.direction || ""}
            onChange={(e) =>
              onChange(
                "direction",
                e.target.value ? (e.target.value as HouseDirection) : undefined,
              )
            }
          >
            <option value="">-- Chọn hướng nhà --</option>
            {Object.values(HouseDirection).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Pháp lý</label>
          <select
            className="border rounded px-3 py-2"
            value={payload.legalStatus || ""}
            onChange={(e) =>
              onChange(
                "legalStatus",
                e.target.value ? (e.target.value as LegalStatus) : undefined,
              )
            }
          >
            <option value="">-- Chọn tình trạng pháp lý --</option>
            {Object.values(LegalStatus).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2 mt-6">
        <button
          type="button"
          className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200"
          onClick={() => router.push("/admin/property-posts")}
          disabled={submitting}
        >
          Hủy
        </button>
        <button
          type="button"
          className={`px-4 py-2 rounded text-white ${canSubmit && !submitting && !loadingData ? "bg-green-600 hover:bg-green-700" : "bg-blue-300 cursor-not-allowed"}`}
          onClick={handleSubmit}
          disabled={!canSubmit || submitting || loadingData}
        >
          {submitting ? "Đang cập nhật..." : "Lưu thay đổi"}
        </button>
      </div>
    </div>
  );
}
