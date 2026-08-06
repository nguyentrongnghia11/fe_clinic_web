"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePropertyPost } from "./hooks/usePropertyPost";
import { IPropertyPost } from "../property/models/property.model";
import { toast } from "react-hot-toast";
import PropertyPostForm from "./components/PropertyPostForm";

interface EditPropertyPostProps {
  slug: string;
}

const EditPropertyPost: React.FC<EditPropertyPostProps> = ({ slug }) => {
  const router = useRouter();
  const { getPropertyPost } = usePropertyPost();
  const [propertyPost, setPropertyPost] = useState<IPropertyPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPropertyPost = useCallback(async () => {
    if (!slug) return;

    try {
      setLoading(true);
      const data = await getPropertyPost(slug);
      setPropertyPost(data);
      setError(null);
    } catch (err) {
      setError("Không thể tải thông tin dự án");
      toast.error("Không thể tải thông tin dự án");
    } finally {
      setLoading(false);
    }
  }, [slug, getPropertyPost]);

  useEffect(() => {
    fetchPropertyPost();
  }, [fetchPropertyPost]);

  const handleSuccess = () => {
    toast.success("Cập nhật thành công");
    router.push("/post-property");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-neutral-200 border-t-brand rounded-full animate-spin mb-4" />
        <p className="text-neutral-500 text-sm">Đang tải thông tin...</p>
      </div>
    );
  }

  if (error || !propertyPost) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-neutral-900 mb-1">
          Không tìm thấy dự án
        </h3>
        <p className="text-sm text-neutral-500 mb-4">
          {error || "Dự án này có thể đã bị xóa hoặc không tồn tại."}
        </p>
        <button
          onClick={() => router.push("/post-property")}
          className="px-4 py-2 bg-brand text-white rounded-lg text-sm hover:bg-brand/90 transition-colors"
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="bg-white border-b border-neutral-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 py-3 text-sm text-neutral-500">
            <Link href="/" className="hover:text-brand transition-colors">
              Trang chủ
            </Link>
            <span>/</span>
            <Link
              href="/post-property"
              className="hover:text-brand transition-colors"
            >
              Quản lý tin đăng
            </Link>
            <span>/</span>
            <span className="text-neutral-900 font-medium">Chỉnh sửa tin</span>
          </div>
          <div className="flex items-center gap-3 pb-4">
            <div className="w-10 h-10 rounded-lg bg-brand flex items-center justify-center text-white">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">
                Chỉnh sửa tin đăng
              </h1>
              <p className="text-sm text-neutral-500">
                Cập nhật thông tin bất động sản của bạn
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-6">
        <PropertyPostForm
          initialValues={
            propertyPost as unknown as Partial<IPropertyPostCreate>
          }
          slug={propertyPost.slug}
          onSuccess={handleSuccess}
        />
      </div>
    </div>
  );
};

export default EditPropertyPost;
