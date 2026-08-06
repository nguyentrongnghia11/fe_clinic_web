"use client";

import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CreatePostDto,
  UpdatePostDto,
  Category,
  CategoryInfo,
  PostStatus,
  Post,
  PostSEO,
} from "../models/post.model";
import PostCategoryTree from "./CategoryPostTree";
import SunEditor from "suneditor-react";
import "suneditor/dist/css/suneditor.min.css";
import { usePosts } from "@/modules/admin/posts/hooks/usePosts";
import SunEditer from "../../common/components/SunEditer";
import { useAuth } from "@/context/AuthContext";

/** Loại bỏ domain từ HTML, chỉ giữ phần relative */
const removeDomain = (html: string): string =>
  html.replace(new RegExp(`${process.env.NEXT_PUBLIC_API_URL}`, "g"), "");

/** Lấy thumbnail gốc nếu edit */
const getInitialThumbnail = (initialData?: CreatePostDto | UpdatePostDto) =>
  initialData?.thumbnail?.[0] || "";

type Props = {
  initialData?: CreatePostDto | UpdatePostDto;
  isEdit?: boolean;
  onSubmit?: (data: CreatePostDto | UpdatePostDto, slug?: string) => void;
};

const PostForm: React.FC<Props> = ({ initialData, isEdit = false }) => {
  const {
    categoriesQuery,
    uploadImageMutation,
    createMutation,
    updateMutation,
  } = usePosts();
  const { user } = useAuth();
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState(initialData?.name || "");
  const [excerpt, setExcerpt] = useState("");
  const [postData, setPostData] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const initialThumbnail = getInitialThumbnail(initialData);

  const [publishedDate, setPublishedDate] = useState("");
  const [publishedTime, setPublishedTime] = useState("");
  const [slug, setSlug] = useState(
    isEdit && initialData?.slug ? initialData.slug : ""
  );
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [ogImageFile, setOgImageFile] = useState<File | null>(null);
  const [ogImageUrl, setOgImageUrl] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [robotsIndex, setRobotsIndex] = useState("index");
  const [robotsFollow, setRobotsFollow] = useState("follow");

  // Scheduling state
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  // Preview modal state
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState<Partial<Post>>({
    name: "",
    excerpt: "",
    postData: "",
    author: user?.fullName || "",
    thumbnail: [],
    publishedDate: new Date().toISOString(),
    category: { main: [], sub: [] },
    status: PostStatus.Draft,
    isVisible: true,
  });
  // load excerpt & postData ban đầu
  useEffect(() => {
    if (initialData?.excerpt) {
      setExcerpt(
        initialData.excerpt.replace(
          /src="\/uploads/g,
          `src="${process.env.NEXT_PUBLIC_API_URL}/uploads`
        )
      );
    }
    if (initialData?.postData) {
      setPostData(
        initialData.postData.replace(
          /src="\/uploads/g,
          `src="${process.env.NEXT_PUBLIC_API_URL}/uploads`
        )
      );
    }
    if (initialData?.seo) {
      const s = initialData.seo;
      setSeoTitle(s.seoTitle || "");
      setMetaDescription(s.metaDescription || "");
      setKeywords(s.keywords || "");
      setOgImageUrl(s.ogImage || "");
      setOgTitle(s.ogTitle || "");
      setOgDescription(s.ogDescription || "");
      setCanonicalUrl(s.canonicalUrl || "");
      if (s.robotsMeta) {
        setRobotsIndex(s.robotsMeta.includes("noindex") ? "noindex" : "index");
        setRobotsFollow(s.robotsMeta.includes("nofollow") ? "nofollow" : "follow");
      }
    }
  }, [initialData]);

  // khởi tạo ngày giờ input
  useEffect(() => {
    const date = new Date(initialData?.publishedDate || Date.now());

    // Lấy ngày theo UTC để tránh lệch múi giờ
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");
    setPublishedDate(`${y}-${m}-${d}`);

    // Lấy giờ phút theo UTC
    const hh = String(date.getUTCHours()).padStart(2, "0");
    const mm = String(date.getUTCMinutes()).padStart(2, "0");
    setPublishedTime(`${hh}:${mm}`);
  }, [initialData, isEdit]);

  const [selectedCategoryNames, setSelectedCategoryNames] = useState<string[]>(
    []
  );

  useEffect(() => {
    if (isEdit && initialData?.category) {
      const selectedNames = [
        ...initialData.category.main,
        ...initialData.category.sub,
      ];
      setSelectedCategoryNames(selectedNames);
    }
  }, [initialData, isEdit]); // ✅ Lắng nghe toàn bộ initialData thay vì category riêng lẻ

  const handleCategoryChange = (cat: Category, checked: boolean) => {
    setSelectedCategoryNames((prev) =>
      checked ? [...prev, cat.name] : prev.filter((n) => n !== cat.name)
    );
  };

  const handleThumbnailChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setThumbnailFile(e.target.files[0]);
  };

  const handleOgImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setOgImageFile(e.target.files[0]);
      setOgImageUrl("");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("❌ Tiêu đề không được để trống!");
      return;
    }
    setIsSubmitting(true);

    // to ISO UTC
    let publishedISO: string;
    try {
      const [yy, mm, dd] = publishedDate.split("-").map(Number);
      const [hh, min] = publishedTime.split(":").map(Number);
      publishedISO = new Date(Date.UTC(yy, mm - 1, dd, hh, min)).toISOString();
    } catch {
      alert("❌ Ngày giờ không hợp lệ");
      setIsSubmitting(false);
      return;
    }

    // upload thumbnail
    let thumbnailUrls: string[] = [];
    if (thumbnailFile) {
      try {
        const { url } = await uploadImageMutation.mutateAsync(thumbnailFile);
        console.log("url", url);
        if (!url) {
          throw new Error("URL ảnh không hợp lệ");
        }
        // Không cần chuyển đổi URL vì imageUrl đã là đường dẫn tương đối
        thumbnailUrls = [url];
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Upload ảnh thất bại";
        alert(`❌ ${errorMessage}`);
        console.error("Chi tiết lỗi upload:", error);
        setIsSubmitting(false);
        return;
      }
    } else if (initialThumbnail) {
      thumbnailUrls = [initialThumbnail];
    }

    // upload OG image
    let ogImageFinalUrl = ogImageUrl;
    if (ogImageFile) {
      try {
        const { url } = await uploadImageMutation.mutateAsync(ogImageFile);
        if (url) ogImageFinalUrl = url;
      } catch {
        console.error("Upload OG image thất bại");
      }
    }

    // build categories
    const allCats = categoriesQuery.data?.data || [];
    const picked = allCats.filter((c) =>
      selectedCategoryNames.includes(c.name)
    );
    const mainCats = picked.filter((c) => c.level === 0).map((c) => c.name);
    const subCats = picked.filter((c) => c.level > 0).map((c) => c.name);
    const categoryInfo: CategoryInfo = { main: mainCats, sub: subCats };

    // các field chung
    const common = {
      name: name.trim(),
      excerpt: removeDomain(excerpt),
      postData: removeDomain(postData),
      author: user?.fullName || user?.email || "Admin",
      thumbnail: thumbnailUrls,
      publishedDate: publishedISO,
      category: categoryInfo,
      seo: {
        seoTitle: seoTitle.trim(),
        metaDescription: metaDescription.trim(),
        keywords: keywords.trim(),
        ogImage: ogImageFinalUrl,
        ogTitle: ogTitle.trim(),
        ogDescription: ogDescription.trim(),
        canonicalUrl: canonicalUrl.trim(),
        robotsMeta: [robotsIndex, robotsFollow].filter(r => r !== "index" || r !== "follow" ? r !== "index" && r !== "follow" : false).join(", "),
      } as PostSEO,
      ...(isScheduled && scheduleDate && {
        scheduledAt: new Date(`${scheduleDate}T${scheduleTime || "00:00"}`).toISOString(),
      }),
    };

    try {
      if (isEdit && initialData && "slug" in initialData) {
        // Update: thêm id + slug
        const payload: UpdatePostDto = {
          id: initialData.id,
          slug: slug.trim() || initialData.slug,
          ...common,
        };
        await updateMutation.mutateAsync({
          slug: initialData.slug,
          data: payload,
        });
      } else {
        // Create: ép luôn id="" & slug=""
        const payload: CreatePostDto = {
          id: "",
          slug: "",
          ...common,
        };
        await createMutation.mutateAsync(payload);
      }
      router.push("/admin/posts");
    } catch {
      alert("❌ Gửi form thất bại");
      setIsSubmitting(false);
    }
  };

  const getStatusLabel = (status: PostStatus): { label: string; color: string } => {
    switch (status) {
      case PostStatus.Draft:
        return { label: "Nháp", color: "bg-gray-200 text-gray-800" };
      case PostStatus.Pending:
        return { label: "Chờ duyệt", color: "bg-yellow-200 text-yellow-800" };
      case PostStatus.Approved:
        return { label: "Đã duyệt", color: "bg-green-200 text-green-800" };
      case PostStatus.Rejected:
        return { label: "Từ chối", color: "bg-red-200 text-red-800" };
      default:
        return { label: "Không xác định", color: "bg-gray-200 text-gray-800" };
    }
  };
  const handleStatusChange = (newStatus: PostStatus) => {
    setFormData((prev) => ({ ...prev, status: newStatus }));
  };
  const handleVisibilityChange = () => {
    setFormData((prev) => ({ ...prev, isVisible: !prev.isVisible }));
  };
  return (
    <>
      <form onSubmit={handleSubmit} className="p-4 rounded-lg bg-white shadow">
        <div className="flex flex-col md:flex-row gap-6">
          {/* LEFT */}
          <div className="md:w-8/12 space-y-6">
            {/* Tiêu đề */}
            <div>
              <label className="block font-medium mb-1">Tiêu đề</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>

            {/* Slug (chỉ hiển thị khi chỉnh sửa) */}
            {isEdit && (
              <div>
                <label className="block font-medium mb-1">Đường dẫn URL</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full border px-3 py-2 rounded"
                  placeholder="nhap-slug-tuy-chon"
                />
              </div>
            )}

            {/* Excerpt */}
            {/* <div>
            <label className="block font-medium mb-1">Mô tả ngắn</label>
            <SunEditer postData={excerpt} setPostData={setExcerpt} /> */}
            {/* <SunEditor
              height="300px"
              setContents={excerpt}
              onChange={(c) => setExcerpt(c)}
              setOptions={{
                buttonList: [
                  [
                    "undo",
                    "redo",
                    "bold",
                    "italic",
                    "underline",
                    "strike",
                    "subscript",
                    "superscript",
                    "font",
                    "fontSize",
                    "formatBlock",
                    "paragraphStyle",
                    "blockquote",
                    "align",
                    "list",
                    "lineHeight",
                    "horizontalRule",
                    "table",
                    "link",
                    "image",
                    "video",
                    "audio",
                    "fullScreen",
                    "showBlocks",
                    "codeView",
                    "preview",
                    "print",
                    "removeFormat",
                  ],
                ],
                defaultStyle: "z-index: 10; position: relative;",
              }}
            /> */}
            {/* </div> */}

            {/* Nội dung */}
            <div>
              <label className="block font-medium mb-1">Nội dung</label>
              <SunEditer postData={postData} setPostData={setPostData} />
              {/* <SunEditor
              height="500px"
              setContents={postData}
              onChange={(c) => setPostData(c)}
              setOptions={{
                buttonList: [
                  [
                    // Đưa các nút hay dùng lên đầu
                    "bold",
                    "italic",
                    "underline",
                    "strike",
                    "font",
                    "fontSize",
                    "formatBlock",
                    "paragraphStyle",
                    "align",
                    "list",
                    "lineHeight",
                    "undo",
                    "redo",
                    "blockquote",
                    "horizontalRule",
                    "table",
                    "link",
                    "image",
                    "video",
                    "audio",
                    "subscript",
                    "superscript",
                    "fullScreen",
                    "showBlocks",
                    "codeView",
                    "preview",
                    "print",
                    "removeFormat",
                  ],
                ],
                defaultStyle: "position: relative;",
                // Ghim toolbar lên top, không bị cuộn theo nội dung
                stickyToolbar: 80,
                // Nếu muốn toolbar luôn hiển thị khi cuộn, có thể dùng stickyToolbar: true
              }}
            /> */}
            </div>

            {/* Ngày giờ */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1">Ngày đăng</label>
                <input
                  type="date"
                  value={publishedDate}
                  onChange={(e) => setPublishedDate(e.target.value)}
                  className="w-full border px-2 py-1 rounded"
                />
              </div>
              <div>
                <label className="block mb-1">Giờ đăng</label>
                <input
                  type="time"
                  value={publishedTime}
                  onChange={(e) => setPublishedTime(e.target.value)}
                  className="w-full border px-2 py-1 rounded"
                />
              </div>
            </div>

            {/* SEO */}
            <div className="rounded-lg border border-blue-200 bg-green-50/30 p-5 space-y-5">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3 className="font-semibold text-neutral-900">SEO</h3>
              </div>

              {/* SEO Title */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  SEO Title
                  <span className="text-neutral-400 font-normal ml-1">(Tiêu đề tìm kiếm)</span>
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  maxLength={70}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="VD: Mua bán nhà đất TP.HCM giá rẻ | TintucBDS"
                />
                <p className="mt-1 text-xs text-neutral-400">{seoTitle.length}/70 ký tự — Nên 50–70</p>
              </div>

              {/* Meta Description */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Meta Description
                  <span className="text-neutral-400 font-normal ml-1">(Mô tả tìm kiếm)</span>
                </label>
                <textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  maxLength={160}
                  rows={2}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="VD: Cập nhật tin tức và mua bán bất động sản TP.HCM mới nhất, giá tốt, uy tín."
                />
                <p className="mt-1 text-xs text-neutral-400">{metaDescription.length}/160 ký tự — Nên 120–160</p>
              </div>

              {/* Keywords */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Keywords
                  <span className="text-neutral-400 font-normal ml-1">(Từ khóa SEO)</span>
                </label>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="VD: nhà đất, bất động sản, mua nhà tphcm"
                />
                <p className="mt-1 text-xs text-neutral-400">Phân cách bằng dấu phẩy</p>
              </div>

              <hr className="border-neutral-200" />

              {/* OG Image */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  OG Image
                  <span className="text-neutral-400 font-normal ml-1">(Ảnh chia sẻ mạng xã hội)</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleOgImageChange}
                    className="text-sm"
                  />
                  <span className="text-xs text-neutral-400">Khuyến nghị: 1200×630</span>
                </div>
                {ogImageFile ? (
                  <img src={URL.createObjectURL(ogImageFile)} alt="OG preview" className="mt-2 w-48 h-28 object-cover rounded-lg border" />
                ) : ogImageUrl ? (
                  <img src={`${process.env.NEXT_PUBLIC_API_URL}${ogImageUrl}`} alt="OG preview" className="mt-2 w-48 h-28 object-cover rounded-lg border" />
                ) : null}
              </div>

              {/* OG Title */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  OG Title
                  <span className="text-neutral-400 font-normal ml-1">(Tiêu đề chia sẻ)</span>
                </label>
                <input
                  type="text"
                  value={ogTitle}
                  onChange={(e) => setOgTitle(e.target.value)}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="Tiêu đề khi share lên Facebook, Zalo..."
                />
              </div>

              {/* OG Description */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  OG Description
                  <span className="text-neutral-400 font-normal ml-1">(Mô tả chia sẻ)</span>
                </label>
                <textarea
                  value={ogDescription}
                  onChange={(e) => setOgDescription(e.target.value)}
                  rows={2}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="Mô tả ngắn hấp dẫn khi share link"
                />
              </div>

              <hr className="border-neutral-200" />

              {/* Canonical URL */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Canonical URL
                  <span className="text-neutral-400 font-normal ml-1">(Link chuẩn tránh trùng lặp)</span>
                </label>
                <input
                  type="url"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  placeholder="https://tintucbds.vn/duong-dan-chinh"
                />
              </div>

              {/* Robots Meta */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Robots Meta
                  <span className="text-neutral-400 font-normal ml-1">(Điều khiển Google bot)</span>
                </label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={robotsIndex === "index"}
                      onChange={(e) => setRobotsIndex(e.target.checked ? "index" : "noindex")}
                      className="w-4 h-4 accent-brand"
                    />
                    <span className="text-sm text-neutral-700">
                      <span className="font-medium">Index</span>
                      <span className="text-neutral-400 ml-1">— Cho phép Google index</span>
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={robotsFollow === "follow"}
                      onChange={(e) => setRobotsFollow(e.target.checked ? "follow" : "nofollow")}
                      className="w-4 h-4 accent-brand"
                    />
                    <span className="text-sm text-neutral-700">
                      <span className="font-medium">Follow</span>
                      <span className="text-neutral-400 ml-1">— Theo các link trong trang</span>
                    </span>
                  </label>
                </div>
                <p className="mt-1.5 text-xs text-neutral-400">
                  Mã robots hiện tại: {robotsIndex}, {robotsFollow}
                </p>
              </div>
            </div>

            {/* Thumbnail */}
            <div>
              <label className="block font-medium mb-1">Ảnh đại diện</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
              />
              {thumbnailFile ? (
                <img
                  src={URL.createObjectURL(thumbnailFile)}
                  alt="preview"
                  className="w-24 h-24 mt-2 rounded shadow"
                />
              ) : initialThumbnail ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL}${initialThumbnail}`}
                  alt="preview"
                  className="w-24 h-24 mt-2 rounded shadow"
                />
              ) : null}
            </div>
          </div>
          {/* RIGHT: Categories */}
          <div className="md:w-4/12">
            <h3 className="text-xl font-semibold mb-3">Chọn danh mục</h3>
            {categoriesQuery.isLoading ? (
              <p>Đang tải...</p>
            ) : (
              <PostCategoryTree
                categories={categoriesQuery.data?.data || []}
                selectedCategoryNames={selectedCategoryNames}
                handleCategoryChange={handleCategoryChange}
              />
            )}
          </div>
        </div>
        {/* <div className="mb-6">
        <label className="block mb-2 text-sm font-medium text-gray-700">
          Trạng thái phê duyệt
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.values(PostStatus).map((status) => {
            const { label, color } = getStatusLabel(status);
            return (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusChange(status)}
                className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                  formData.status === status
                    ? `${color} font-medium`
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div> */}

        {/* Trạng thái hiển thị */}
        {/* <div className="mb-6">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={formData.isVisible}
            onChange={handleVisibilityChange}
            className="sr-only peer"
          />
          <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
          <span className="ms-3 text-sm font-medium text-gray-700">
            {formData.isVisible ? "Hiển thị" : "Ẩn"}
          </span>
        </label>
      </div> */}
        {/* Actions */}
        <div className="fixed bottom-6 right-6 z-50 flex gap-3">
          {/* Scheduling toggle */}
          <div className="flex items-center gap-3 bg-white border border-neutral-200 rounded-lg px-4 py-2 shadow-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isScheduled}
                onChange={(e) => setIsScheduled(e.target.checked)}
                className="w-4 h-4 accent-green-600"
              />
              <span className="text-sm font-medium text-neutral-700">Hẹn giờ đăng</span>
            </label>
            {isScheduled && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="px-2 py-1 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-600/30"
                />
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="px-2 py-1 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-600/30"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-lg shadow-lg hover:bg-neutral-200 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Xem trước
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/posts")}
            disabled={isSubmitting}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg shadow-lg hover:bg-gray-400 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2 rounded text-white shadow-lg ${isSubmitting ? "bg-blue-400" : "bg-green-600 hover:bg-green-700"
              }`}
          >
            {isSubmitting
              ? isEdit
                ? "Đang cập nhật..."
                : "Đang tạo..."
              : isScheduled
                ? "Hẹn giờ đăng"
                : isEdit
                  ? "Cập nhật bài viết"
                  : "Tạo bài viết"}
          </button>
        </div>
      </form>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-neutral-900">Xem trước bài viết</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-8">
              {/* Google SERP Preview */}
              <div>
                <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Kết quả tìm kiếm Google</h4>
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4">
                  <p className="text-green-700 text-sm truncate">
                    {canonicalUrl || "https://tintucbds.vn/"}
                  </p>
                  <h2 className="text-xl text-[#1a0dab] hover:underline cursor-pointer font-normal mt-0.5">
                    {seoTitle || name || "Tiêu đề bài viết"}
                  </h2>
                  <p className="text-[#006621] text-sm mt-1 leading-snug">
                    {metaDescription || excerpt?.replace(/<[^>]+>/g, "").substring(0, 160) || "Mô tả SEO sẽ hiển thị ở đây..."}
                  </p>
                </div>
              </div>

              {/* Social Share Preview */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Facebook / Zalo</h4>
                  <div className="border border-neutral-200 rounded-xl overflow-hidden">
                    {(ogImageFile ? URL.createObjectURL(ogImageFile) : ogImageUrl || initialThumbnail) ? (
                      <img
                        src={ogImageFile ? URL.createObjectURL(ogImageFile) : ogImageUrl ? `${process.env.NEXT_PUBLIC_API_URL}${ogImageUrl}` : `${process.env.NEXT_PUBLIC_API_URL}${initialThumbnail}`}
                        alt="OG preview"
                        className="w-full h-36 object-cover"
                      />
                    ) : (
                      <div className="w-full h-36 bg-neutral-100 flex items-center justify-center">
                        <span className="text-neutral-400 text-sm">Chưa có ảnh OG</span>
                      </div>
                    )}
                    <div className="p-3">
                      <p className="text-xs text-neutral-500 uppercase font-bold">{ogTitle || name || "tintucbds.vn"}</p>
                      <p className="text-sm font-medium text-neutral-900 mt-0.5 line-clamp-2">{ogDescription || metaDescription || excerpt?.replace(/<[^>]+>/g, "").substring(0, 160) || "Mô tả chia sẻ..."}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Card chia sẻ</h4>
                  <div className="border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="p-3 border-b border-neutral-100">
                      <p className="text-xs text-neutral-500 uppercase font-bold">tintucbds.vn</p>
                      <p className="text-sm font-medium text-neutral-900 mt-0.5 line-clamp-2">{ogTitle || name || "Tiêu đề chia sẻ"}</p>
                      <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{ogDescription || metaDescription || "Mô tả ngắn..."}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Post content preview */}
              <div>
                <h4 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Xem trước bài viết</h4>
                <div className="border border-neutral-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    {initialThumbnail ? (
                      <img src={`${process.env.NEXT_PUBLIC_API_URL}${initialThumbnail}`} alt="thumb" className="w-16 h-16 rounded-lg object-cover" />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-neutral-100" />
                    )}
                    <div>
                      <h1 className="text-2xl font-bold text-neutral-900">{name || "Tiêu đề bài viết"}</h1>
                      <p className="text-sm text-neutral-500 mt-1">Tác giả: {formData.author || "Admin"}</p>
                    </div>
                  </div>
                  <div className="text-neutral-700 text-sm leading-relaxed line-clamp-4"
                    dangerouslySetInnerHTML={{ __html: excerpt || "" }} />
                  {isScheduled && scheduleDate && (
                    <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Đăng lúc: {new Date(`${scheduleDate}T${scheduleTime || "00:00"}`).toLocaleString("vi-VN")}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PostForm;
