"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePostBySlug, usePosts } from "@/modules/admin/posts/hooks/usePosts";
import { PostStatus, PostSEO } from "@/modules/admin/posts/models/post.model";
import { transformSunEditorHtml } from "@/utils/transformSunEditorHtml";
import {
  FaArrowLeft,
  FaEdit,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaClock,
  FaGlobe,
  FaLock,
  FaTag,
  FaSearch,
  FaShareAlt,
  FaLink,
  FaRobot,
} from "react-icons/fa";

interface ViewPostProps {
  slug: string;
}

const getStatusConfig = (status: PostStatus) => {
  switch (status) {
    case PostStatus.Draft: return { label: "Nháp", color: "bg-gray-100 text-gray-700 border border-gray-300", icon: FaLock };
    case PostStatus.Pending: return { label: "Chờ duyệt", color: "bg-yellow-50 text-yellow-700 border border-yellow-300", icon: FaClock };
    case PostStatus.Approved: return { label: "Đã duyệt", color: "bg-green-50 text-green-700 border border-green-300", icon: FaCheckCircle };
    case PostStatus.Rejected: return { label: "Từ chối", color: "bg-red-50 text-red-700 border border-red-300", icon: FaClock };
    default: return { label: status, color: "bg-gray-100 text-gray-700", icon: FaTag };
  }
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ViewPost: React.FC<ViewPostProps> = ({ slug }) => {
  const router = useRouter();
  const { data: post, isLoading, isError } = usePostBySlug(slug);
  const { updateVisibilityMutation } = usePosts();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-green-600 rounded-full animate-spin" />
        <p className="mt-4 text-gray-500">Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">Không tìm thấy bài viết</p>
        <Link href="/admin/posts" className="text-green-600 hover:underline">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const status = getStatusConfig(post.status || PostStatus.Draft);
  const StatusIcon = status.icon;
  const seo = post.seo as PostSEO | undefined;

  const getThumbnail = () => {
    const t = post.thumbnail?.[0];
    if (!t) return null;
    if (/^(https?:\/\/)/.test(t)) return t;
    if (t.startsWith("/uploads")) return `${process.env.NEXT_PUBLIC_API_URL}${t}`;
    return t;
  };

  const thumb = getThumbnail();

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/posts"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FaArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Xem chi tiết bài viết</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/posts/edit/${post.slug}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            <FaEdit className="w-4 h-4" />
            Chỉnh sửa
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bài viết chính */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Thumbnail */}
            {thumb && (
              <div className="relative w-full h-64 md:h-80 overflow-hidden bg-gray-100">
                <img src={thumb} alt={post.name} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="p-6 space-y-5">
              {/* Status badges */}
              <div className="flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${status.color}`}>
                  <StatusIcon className="w-4 h-4" />
                  {status.label}
                </span>
                {post.isVisible ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-300">
                    <FaEye className="w-4 h-4" /> Đang hiển thị
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 text-gray-600 border border-gray-300">
                    <FaEyeSlash className="w-4 h-4" /> Đang ẩn
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                {post.name}
              </h1>

              {/* Meta info */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 pb-4 border-b border-gray-100">
                {post.author && (
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600">
                      {post.author.charAt(0).toUpperCase()}
                    </span>
                    {post.author}
                  </span>
                )}
                {post.publishedDate && (
                  <span className="flex items-center gap-1.5">
                    <FaClock className="w-4 h-4" />
                    {formatDate(post.publishedDate)}
                  </span>
                )}
              </div>

              {/* Excerpt */}
              {post.excerpt && (
                <div
                  className="bg-green-50 border-l-4 border-blue-400 rounded-r-lg p-4 text-gray-700 italic"
                  dangerouslySetInnerHTML={{ __html: transformSunEditorHtml(post.excerpt) }}
                />
              )}

              {/* Content */}
              {post.postData && (
                <div className="prose max-w-none">
                  <div
                    className="sun-editor-editable"
                    dangerouslySetInnerHTML={{ __html: transformSunEditorHtml(post.postData) }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Thông tin cơ bản */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Thông tin bài viết</h3>

            <div className="space-y-3">
              {post.slug && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Slug</p>
                  <p className="text-sm text-gray-800 font-mono bg-gray-50 px-2 py-1.5 rounded break-all">{post.slug}</p>
                </div>
              )}
              {post.publishedDate && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Ngày đăng</p>
                  <p className="text-sm text-gray-800">{formatDate(post.publishedDate)}</p>
                </div>
              )}
              {(post as any).scheduledAt && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Hẹn giờ đăng</p>
                  <p className="text-sm text-green-600 font-medium">{formatDate((post as any).scheduledAt)}</p>
                </div>
              )}
              {(post as any).approvedDate && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Ngày duyệt</p>
                  <p className="text-sm text-gray-800">{formatDate((post as any).approvedDate)}</p>
                </div>
              )}
              {(post as any).approvedBy && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Người duyệt</p>
                  <p className="text-sm text-gray-800">{(post as any).approvedBy}</p>
                </div>
              )}
            </div>
          </div>

          {/* SEO Info */}
          {seo && (
            <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-5 space-y-4">
              <h3 className="font-semibold text-gray-900 border-b border-green-100 pb-3 flex items-center gap-2">
                <FaSearch className="w-4 h-4 text-green-600" />
                SEO
              </h3>

              <div className="space-y-3">
                {seo.seoTitle && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">SEO Title</p>
                    <p className="text-sm text-gray-800 bg-gray-50 px-2 py-1.5 rounded">{seo.seoTitle}</p>
                  </div>
                )}
                {seo.metaDescription && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Meta Description</p>
                    <p className="text-sm text-gray-700 bg-gray-50 px-2 py-1.5 rounded leading-relaxed">{seo.metaDescription}</p>
                  </div>
                )}
                {seo.keywords && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Keywords</p>
                    <div className="flex flex-wrap gap-1">
                      {seo.keywords.split(",").map((kw, i) => (
                        <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">{kw.trim()}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-green-100 pt-4 space-y-3">
                {seo.ogTitle && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">OG Title</p>
                    <p className="text-sm text-gray-800">{seo.ogTitle}</p>
                  </div>
                )}
                {seo.ogDescription && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">OG Description</p>
                    <p className="text-sm text-gray-700 leading-relaxed">{seo.ogDescription}</p>
                  </div>
                )}
                {seo.ogImage && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">OG Image</p>
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL}${seo.ogImage}`}
                      alt="OG"
                      className="w-full h-28 object-cover rounded-lg border border-gray-200"
                    />
                  </div>
                )}
              </div>

              <div className="border-t border-green-100 pt-4 space-y-3">
                {seo.canonicalUrl && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <FaLink className="w-3 h-3" /> Canonical URL
                    </p>
                    <p className="text-xs text-green-600 bg-green-50 px-2 py-1.5 rounded break-all">{seo.canonicalUrl}</p>
                  </div>
                )}
                {seo.robotsMeta && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <FaRobot className="w-3 h-3" /> Robots
                    </p>
                    <span className="px-2 py-0.5 bg-gray-800 text-white text-xs rounded font-mono">{seo.robotsMeta}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Preview Google */}
          {seo && (seo.seoTitle || seo.metaDescription) && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Xem trước Google</h3>
              <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3">
                <p className="text-green-700 text-xs truncate mb-0.5">
                  {seo.canonicalUrl || "https://tintucbds.vn/"}
                </p>
                <h2 className="text-lg text-[#1a0dab] hover:underline cursor-pointer font-normal leading-tight mb-1">
                  {seo.seoTitle || post.name}
                </h2>
                <p className="text-[#006621] text-xs leading-snug">
                  {seo.metaDescription || "Mô tả SEO sẽ hiển thị ở đây..."}
                </p>
              </div>
            </div>
          )}

          {/* Toggle visibility */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-3 mb-4">Hành động</h3>
            <button
              onClick={() => {
                if (!confirm(`Bạn có chắc muốn ${post.isVisible ? "ẩn" : "hiển thị"} bài viết này?`)) return;
                updateVisibilityMutation.mutate({ slug: post.slug, isVisible: !post.isVisible });
              }}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                post.isVisible
                  ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                  : "bg-green-50 text-green-600 border border-green-200 hover:bg-green-100"
              }`}
            >
              {post.isVisible ? <><FaEyeSlash className="w-4 h-4" /> Ẩn bài viết</> : <><FaEye className="w-4 h-4" /> Hiển thị bài viết</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewPost;
