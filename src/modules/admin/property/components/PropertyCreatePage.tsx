"use client";

import React, { useCallback, useMemo, useState } from "react";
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

type CreatePayload = {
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
  transactionType?: string;
  propertyType?: string;
  direction?: string;
  legalStatus?: string;
};

const initialPayload: CreatePayload = {
  slug: "",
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
};

export function PropertyCreatePage() {
  const router = useRouter();
  const [payload, setPayload] = useState<CreatePayload>(initialPayload);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const onChange = (
    key: keyof CreatePayload,
    value: CreatePayload[keyof CreatePayload],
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
      setLoading(true);
      // Payload tối thiểu đúng backend CreatePropertyPostDto (bắt buộc)
      const dto = {
        ...payload,
        transactionType: payload.transactionType as TransactionType | undefined,
        propertyType: payload.propertyType as PropertyType | undefined,
        direction: payload.direction as HouseDirection | undefined,
        legalStatus: payload.legalStatus as LegalStatus | undefined,
      };
      await AdminPropertyService.createProperty(dto);
      router.push("/admin/property-posts");
    } catch (e: unknown) {
      const err = e as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể tạo bài đăng",
      );
    } finally {
      setLoading(false);
    }
  }, [canSubmit, payload, router]);

  return (
    <div className="p-4 max-w-4xl">
      <h1 className="text-2xl font-bold mb-4">Thêm bất động sản</h1>

      {error && (
        <div className="mb-4 rounded bg-red-50 border border-red-200 text-red-700 p-3">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Slug *</label>
          <input
            className="border rounded px-3 py-2"
            value={payload.slug}
            onChange={(e) => onChange("slug", e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Tiêu đề *</label>
          <input
            className="border rounded px-3 py-2"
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
              onChange("transactionType", e.target.value || undefined)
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
              onChange("propertyType", e.target.value || undefined)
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
            onChange={(e) => onChange("direction", e.target.value || undefined)}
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
              onChange("legalStatus", e.target.value || undefined)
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
          disabled={loading}
        >
          Hủy
        </button>
        <button
          type="button"
          className={`px-4 py-2 rounded text-white ${canSubmit && !loading ? "bg-green-600 hover:bg-green-700" : "bg-blue-300 cursor-not-allowed"}`}
          onClick={handleSubmit}
          disabled={!canSubmit || loading}
        >
          {loading ? "Đang tạo..." : "Tạo mới"}
        </button>
      </div>
    </div>
  );
}
