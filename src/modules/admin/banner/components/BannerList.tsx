"use client";
import React, { useState, useCallback } from "react";
import { useBanners } from "../hooks/useBanners";
import { Banner, CreateBannerDto, UpdateBannerDto } from "../models/banner.model";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaImage,
  FaEye,
  FaEyeSlash,
  FaCheck,
  FaTimes,
  FaArrowsAltV,
  FaLink,
} from "react-icons/fa";
import toast from "react-hot-toast";

interface FormState {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  link: string;
  sortOrder: number;
  isActive: boolean;
}

const emptyForm: FormState = {
  title: "",
  subtitle: "",
  description: "",
  imageUrl: "",
  link: "",
  sortOrder: 0,
  isActive: true,
};

export default function BannerList() {
  const {
    bannersQuery,
    createMutation,
    updateMutation,
    deleteMutation,
    reorderMutation,
    includeHidden,
    setIncludeHidden,
  } = useBanners();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [previewUrl, setPreviewUrl] = useState("");
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const banners: Banner[] = bannersQuery.data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, sortOrder: banners.length });
    setPreviewUrl("");
    setShowModal(true);
  };

  const openEdit = (banner: Banner) => {
    setEditingId(banner._id);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || "",
      description: banner.description || "",
      imageUrl: banner.imageUrl,
      link: banner.link || "",
      sortOrder: banner.sortOrder,
      isActive: banner.isActive,
    });
    setPreviewUrl(banner.imageUrl);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
    setPreviewUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Tiêu đề không được để trống");
      return;
    }
    if (!form.imageUrl.trim()) {
      toast.error("Hình ảnh không được để trống");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, dto: form });
        toast.success("Cập nhật banner thành công");
      } else {
        await createMutation.mutateAsync(form);
        toast.success("Tạo banner thành công");
      }
      closeModal();
    } catch {
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa banner này?")) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Xóa banner thành công");
    } catch {
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      await updateMutation.mutateAsync({
        id: banner._id,
        dto: { isActive: !banner.isActive },
      });
      toast.success(banner.isActive ? "Đã tắt banner" : "Đã bật banner");
    } catch {
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleDragStart = (id: string) => setDraggingId(id);
  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (!draggingId || draggingId === id) return;

    const draggedIdx = banners.findIndex((b) => b._id === draggingId);
    const overIdx = banners.findIndex((b) => b._id === id);
    if (draggedIdx === -1 || overIdx === -1) return;

    const reordered = [...banners];
    const [dragged] = reordered.splice(draggedIdx, 1);
    reordered.splice(overIdx, 0, dragged);

    const items = reordered.map((b, i) => ({ id: b._id, sortOrder: i }));
    reorderMutation.mutate(items, {
      onSuccess: () => bannersQuery.refetch(),
    });
  };
  const handleDragEnd = () => setDraggingId(null);

  const handleImageUrlInput = (value: string) => {
    setForm((f) => ({ ...f, imageUrl: value }));
    setPreviewUrl(value);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Banner</h1>
          <p className="text-sm text-gray-500 mt-1">
            Kéo thả để sắp xếp thứ tự banner hiển thị trên trang chủ
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeHidden}
              onChange={(e) => setIncludeHidden(e.target.checked)}
              className="w-4 h-4 accent-green-600"
            />
            Hiện banner ẩn
          </label>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 bg-[#15803D] text-white rounded-lg hover:bg-[#166534] transition-colors font-medium text-sm"
          >
            <FaPlus size={14} />
            Thêm banner
          </button>
        </div>
      </div>

      {/* Loading / Empty */}
      {bannersQuery.isLoading && (
        <div className="text-center py-16 text-gray-400">Đang tải...</div>
      )}
      {!bannersQuery.isLoading && banners.length === 0 && (
        <div className="text-center py-16">
          <FaImage size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">Chưa có banner nào</p>
          <button
            onClick={openCreate}
            className="px-5 py-2 bg-[#15803D] text-white rounded-lg hover:bg-[#166534] transition-colors font-medium text-sm"
          >
            Tạo banner đầu tiên
          </button>
        </div>
      )}

      {/* Grid */}
      {!bannersQuery.isLoading && banners.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {banners.map((banner) => (
            <div
              key={banner._id}
              draggable
              onDragStart={() => handleDragStart(banner._id)}
              onDragOver={(e) => handleDragOver(e, banner._id)}
              onDragEnd={handleDragEnd}
              className={`bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow group ${
                !banner.isActive ? "opacity-60" : ""
              } ${draggingId === banner._id ? "opacity-50 scale-95" : ""}`}
            >
              {/* Image */}
              <div className="relative h-40 bg-gray-100 overflow-hidden">
                {banner.imageUrl ? (
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <FaImage size={40} />
                  </div>
                )}
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => openEdit(banner)}
                    className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-[#15803D] hover:bg-[#15803D] hover:text-white transition-colors"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(banner._id)}
                    className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>
                {/* Active badge */}
                <div className="absolute top-2 left-2 flex items-center gap-1">
                  {banner.isActive ? (
                    <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-semibold rounded-full">
                      Đang bật
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-gray-400 text-white text-xs font-semibold rounded-full">
                      Đã tắt
                    </span>
                  )}
                </div>
                {/* Drag handle */}
                <div className="absolute top-2 right-2 w-7 h-7 bg-black/30 text-white rounded flex items-center justify-center cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity">
                  <FaArrowsAltV size={12} />
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-bold text-gray-900 text-sm line-clamp-1 mb-1">
                  {banner.title}
                </h3>
                {banner.subtitle && (
                  <p className="text-xs text-gray-500 line-clamp-1 mb-2">
                    {banner.subtitle}
                  </p>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <FaArrowsAltV size={10} />
                    #{banner.sortOrder + 1}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleActive(banner)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                        banner.isActive
                          ? "bg-green-50 text-green-500 hover:bg-green-100"
                          : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                      }`}
                      title={banner.isActive ? "Tắt banner" : "Bật banner"}
                    >
                      {banner.isActive ? <FaEye size={12} /> : <FaEyeSlash size={12} />}
                    </button>
                    {banner.link && (
                      <a
                        href={banner.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-7 h-7 rounded-full flex items-center justify-center bg-green-50 text-green-500 hover:bg-green-100 transition-colors"
                        title="Mở link"
                      >
                        <FaLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-bold text-gray-900">
                {editingId ? "Sửa banner" : "Thêm banner mới"}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <FaTimes size={20} />
              </button>
            </div>

            {/* Modal form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Image preview + URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Hình ảnh <span className="text-red-500">*</span>
                </label>
                {previewUrl && (
                  <div className="mb-2 rounded-lg overflow-hidden h-36 bg-gray-100">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={() => setPreviewUrl("")}
                    />
                  </div>
                )}
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) => handleImageUrlInput(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] outline-none"
                />
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Tiêu đề <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="VD: Nền Tảng Bất Động Sản Thông Minh"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] outline-none"
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Phụ đề
                </label>
                <input
                  type="text"
                  placeholder="VD: Kết nối nhà đầu tư với dự án chất lượng"
                  value={form.subtitle}
                  onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mô tả
                </label>
                <textarea
                  placeholder="Mô tả ngắn cho banner..."
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] outline-none resize-none"
                />
              </div>

              {/* Link */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Liên kết (URL)
                </label>
                <input
                  type="url"
                  placeholder="https://bdssodo.vn/property"
                  value={form.link}
                  onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] outline-none"
                />
              </div>

              {/* Sort order */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Thứ tự hiển thị
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D] outline-none"
                />
              </div>

              {/* Active toggle */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    form.isActive ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      form.isActive ? "translate-x-7" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-sm text-gray-600">
                  {form.isActive ? "Đang bật" : "Đã tắt"}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors disabled:opacity-50"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? "Đang lưu..."
                    : editingId
                    ? "Cập nhật"
                    : "Tạo mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
