"use client";

import React from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { transformSunEditorHtml } from "@/utils/transformSunEditorHtml";
import { Post, PostStatus } from "../models/post.model";
import {
  FaCalendarAlt,
  FaArrowLeft,
  FaShareAlt,
  FaNewspaper,
  FaHashtag,
  FaEnvelope,
  FaChevronRight,
  FaListUl,
  FaBookOpen,
  FaGraduationCap,
  FaLightbulb,
  FaChartLine,
  FaSun,
  FaFolder,
} from "react-icons/fa";
import "@/styles/globals.css";
import "@/styles/suneditor.min.css";
import { getFallbackPost, MOCK_RECENT_POSTS } from "../mocks/post.mock";

interface PostDetailClientProps {
  slug: string;
}

interface TocItem {
  id: string;
  text: string;
  level: number;
}



// ── Motion Variants ──
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const slideInRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
};



export default function PostDetailClient({ slug }: PostDetailClientProps) {
  // TẮT CALL API: Lấy trực tiếp dữ liệu mock chuẩn để render cực nhanh và ổn định
  const post = getFallbackPost(slug);
  const isLoading = false;
  const recentPosts = MOCK_RECENT_POSTS;

  const [activeId, setActiveId] = React.useState<string>("");
  const isManualScrolling = React.useRef(false);
  const scrollTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // 1. TỰ ĐỘNG TRÍCH XUẤT MỤC LỤC TỪ BÀI VIẾT (PARSING CHUẨN HTML THỰC TẾ)
  const toc = React.useMemo(() => {
    if (!post?.postData) return [];
    const items: TocItem[] = [];
    let headingCount = 0;

    // Sử dụng Regex để tìm các thẻ h2, h3 từ postData
    const regex = /<(h[23])([^>]*)>([\s\S]*?)<\/h[23]>/gi;
    let match;

    while ((match = regex.exec(post.postData)) !== null) {
      const tag = match[1].toLowerCase();
      const attrs = match[2];
      const rawText = match[3];
      // Loại bỏ các thẻ html nhỏ lồng bên trong text
      const text = rawText.replace(/<[^>]*>/g, "").trim();

      const idMatch = /id=["']([^"']*)["']/i.exec(attrs);
      headingCount++;
      const id = idMatch ? idMatch[1] : `heading-${headingCount}`;

      items.push({
        id,
        text,
        level: tag === "h2" ? 2 : 3,
      });
    }
    return items;
  }, [post?.postData]);

  // 2. TỰ ĐỘNG THÊM ID CHO CÁC TIÊU ĐỀ <h2> VÀ <h3> TRƯỚC KHI RENDER RA DOM
  const processedPostData = React.useMemo(() => {
    if (!post?.postData) return "";
    let headingCount = 0;
    return post.postData.replace(/<(h[23])([^>]*)>/gi, (match, tag, attrs) => {
      if (attrs.includes("id=")) return match;
      headingCount++;
      return `<${tag} id="heading-${headingCount}"${attrs}>`;
    });
  }, [post?.postData]);

  // 3. THEO DÕI ELEMENT ĐANG HIỂN THỊ ĐỂ HIGHLIGHT TRONG MỤC LỤC
  React.useEffect(() => {
    const headings = document.querySelectorAll(".post-content h2, .post-content h3");
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrolling.current) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "0px 0px -70% 0px", threshold: 0.1 }
    );

    headings.forEach((heading) => observer.observe(heading));

    return () => {
      headings.forEach((heading) => observer.unobserve(heading));
    };
  }, [processedPostData]);

  const handleTocClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      isManualScrolling.current = true;
      setActiveId(id);

      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(() => {
        isManualScrolling.current = false;
      }, 800);

      const offset = 90; // offset cho thanh header dính
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const getThumbnailPath = (thumbnail: string): string => {
    if (!thumbnail) return "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80";
    const path = Array.isArray(thumbnail) ? thumbnail[0] : thumbnail;
    if (typeof path === "string" && /^(https?:\/\/)/.test(path)) return path;
    if (typeof path === "string" && path.startsWith("/uploads")) {
      return `${process.env.NEXT_PUBLIC_API_URL}${path}`;
    }
    return path;
  };

  return (
    <div className="bg-white min-h-screen pb-16 pt-4 font-sans text-[#1A1A2E]">
      <div className="container-luxury">
        {/* Breadcrumb & Sleek Back Button at the Top Right */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 border-b border-neutral-100 pb-3">
          <motion.nav
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] font-bold uppercase tracking-wider"
            aria-label="Breadcrumb"
          >
            <ol className="inline-flex items-center space-x-2 text-neutral-400">
              <li>
                <Link href="/" className="hover:text-[#1A1A2E] transition-colors">
                  Trang chủ
                </Link>
              </li>
              <li>
                <FaChevronRight size={7} />
              </li>
              <li>
                <Link href="/tin-tuc" className="hover:text-[#1A1A2E] transition-colors">
                  Tin tức
                </Link>
              </li>
              <li>
                <FaChevronRight size={7} />
              </li>
              <li className="text-neutral-800 font-extrabold">
                {post.name}
              </li>
            </ol>
          </motion.nav>

          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="shrink-0"
          >
            <Link
              href="/tin-tuc"
              className="inline-flex items-center gap-1.5 text-[#1A1A2E] hover:text-black font-extrabold text-[10px] uppercase tracking-widest transition-all border border-neutral-200 px-3.5 py-1.5 hover:bg-neutral-50"
            >
              <FaArrowLeft size={7} />
              <span>Quay lại trang tin tức</span>
            </Link>
          </motion.div>
        </div>

        {/* Layout Grid: Trái là nội dung tin tức, Phải là Sidebar (chứa mục lục sticky) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* CỘT TRÁI: NỘI DUNG TIN TỨC CHI TIẾT */}
          <motion.div
            className="lg:col-span-8 space-y-8"
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            {/* Dynamic TOC Block for mobile screens (shown only on mobile, hidden on desktop, placed at the top of content column) */}
            {toc.length > 0 && (
              <div className="lg:hidden block bg-neutral-50 border border-neutral-200/60 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-200/40 pb-2 flex items-center gap-2">
                  <FaListUl className="text-[#B91C1C]" />
                  <span>Mục lục bài viết</span>
                </h3>
                <nav className="pl-3 border-l border-neutral-200 space-y-2.5">
                  {toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => handleTocClick(e, item.id)}
                      className={`block text-xs transition-all leading-normal ${
                        item.level === 3 ? "pl-4 text-[11px]" : "font-bold"
                      } ${
                        activeId === item.id
                          ? "text-[#B91C1C] font-black"
                          : "text-neutral-500 hover:text-[#1A1A2E]"
                      }`}
                    >
                      {item.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <article className="border border-neutral-200/60 bg-white p-5 sm:p-8 space-y-6">
              {/* Category tag & Date */}
              <div className="flex items-center gap-3">
                {post.category?.main?.[0] && (
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    {post.category.main[0]}
                  </span>
                )}
                <span className="text-xs font-semibold text-neutral-400 flex items-center gap-1.5">
                  <FaCalendarAlt size={10} className="text-neutral-400" />
                  {new Date(post.publishedDate).toLocaleDateString("vi-VN")}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold leading-tight text-[#1A1A2E] uppercase tracking-wide">
                {post.name}
              </h1>

              {/* Author & Share */}
              <div className="flex items-center justify-between border-y border-neutral-100 py-3 text-xs font-bold text-neutral-400">
                <div>
                  Tác giả: <span className="text-neutral-800 font-extrabold">{post.author || "Ban biên tập BĐS Sổ Đỏ"}</span>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Đã sao chép liên kết bài viết!");
                  }}
                  className="flex items-center gap-1.5 text-neutral-800 hover:text-black transition-colors"
                >
                  <FaShareAlt size={10} />
                  <span>CHIA SẺ BÀI VIẾT</span>
                </button>
              </div>

              {/* Featured Image - Banner chính */}
              <div className="relative w-full aspect-[2/1] overflow-hidden bg-neutral-100 border border-neutral-200/40">
                <img
                  src={getThumbnailPath(post.thumbnail)}
                  alt={post.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Excerpt/Tóm tắt bài viết dạng blockquote */}
              {post.excerpt && (
                <div className="p-4 bg-neutral-50 border-l-4 border-neutral-800 text-sm font-semibold text-neutral-600 leading-relaxed italic">
                  {post.excerpt}
                </div>
              )}

              {/* Chi tiết nội dung bài viết */}
              <div className="prose max-w-none text-[#1A1A2E]">
                <div
                  className="sun-editor sun-editor-editable post-content"
                  dangerouslySetInnerHTML={{
                    __html: transformSunEditorHtml(processedPostData),
                  }}
                />
              </div>
            </article>

            {/* Bài viết liên quan (Tin có liên quan hàng dọc tầm 3-4 bài) */}
            <div className="border border-neutral-200/60 bg-white p-5 sm:p-8 space-y-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A2E] border-l-4 border-[#B91C1C] pl-3">
                Tin tức liên quan
              </h3>
              <div className="space-y-4 divide-y divide-neutral-100">
                {recentPosts
                  .filter((p) => p.slug !== slug)
                  .slice(0, 4)
                  .map((recent) => (
                    <div key={recent._id} className="flex gap-4 pt-4 first:pt-0 group">
                      <Link
                        href={`/${recent.slug}`}
                        className="w-24 h-16 sm:w-32 sm:h-20 relative overflow-hidden shrink-0 bg-neutral-100 border border-neutral-200/40"
                      >
                        <img
                          src={getThumbnailPath(recent.thumbnail)}
                          alt={recent.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      </Link>
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <Link href={`/${recent.slug}`}>
                          <h4 className="text-xs sm:text-sm font-black text-[#1A1A2E] group-hover:text-[#B91C1C] transition-colors line-clamp-2 leading-snug">
                            {recent.name}
                          </h4>
                        </Link>
                        <p className="text-[11px] text-neutral-500 line-clamp-2 hidden sm:block leading-relaxed">
                          {recent.excerpt}
                        </p>
                        <p className="text-[9px] text-neutral-400 font-semibold flex items-center gap-1.5 mt-1">
                          <FaCalendarAlt size={9} className="text-[#B91C1C]" />
                          {new Date(recent.publishedDate).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </motion.div>

          {/* CỘT PHẢI: SIDEBAR CHỨA MỤC LỤC BÀI VIẾT STICKY */}
          <motion.aside
            className="lg:col-span-4 space-y-6"
            initial="hidden"
            animate="visible"
            variants={slideInRight}
          >
            <div className="space-y-6 lg:sticky lg:top-24">

              {/* 1. MỤC LỤC BÀI VIẾT DYNAMIC */}
              {toc.length > 0 && (
                <div className="hidden lg:block bg-white border border-neutral-200/60 p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-100 pb-3 flex items-center gap-2">
                    <FaListUl className="text-[#B91C1C]" />
                    <span>Mục lục bài viết</span>
                  </h3>
                  <nav className="relative max-h-[350px] overflow-y-auto scrollbar-thin pl-3 border-l border-neutral-100 space-y-3">
                    {toc.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => handleTocClick(e, item.id)}
                        className={`block text-xs transition-all leading-normal relative ${item.level === 3 ? "pl-4 text-[11px]" : "font-bold"
                          } ${activeId === item.id
                            ? "text-[#B91C1C] font-black before:absolute before:left-[-13px] before:top-1/2 before:-translate-y-1/2 before:w-[3px] before:h-[12px] before:bg-[#B91C1C]"
                            : "text-neutral-500 hover:text-[#1A1A2E]"
                          }`}
                      >
                        {item.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* 2. DANH MỤC CHUYÊN MỤC BÀI VIẾT (Đã xóa hết icon) */}
              <div className="bg-white border border-neutral-200/60 p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-100 pb-3 flex items-center gap-2">
                  <span>Danh mục Tin tức</span>
                </h3>
                <div className="space-y-1.5">
                  {[
                    { name: "Tin tức" },
                    { name: "Kiến thức" },
                    { name: "Hướng dẫn" },
                    { name: "Mẹo hay" },
                    { name: "Tin thị trường" },
                    { name: "Phong thủy" },
                  ].map((cat) => (
                    <Link
                      key={cat.name}
                      href={`/tin-tuc/danh-muc?category=${encodeURIComponent(cat.name)}`}
                      className="flex items-center justify-between py-2 px-2.5 bg-neutral-50 hover:bg-red-50 text-neutral-600 hover:text-[#B91C1C] text-xs font-bold uppercase tracking-wider transition-all border border-transparent hover:border-red-200/40"
                    >
                      <span>{cat.name}</span>
                      <FaChevronRight size={8} />
                    </Link>
                  ))}
                </div>
              </div>

              {/* 3. THẺ CHỦ ĐỀ */}
              <div className="bg-white border border-neutral-200/60 p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-100 pb-3 flex items-center gap-2">
                  <FaHashtag className="text-[#B91C1C]" />
                  <span>Thẻ chủ đề</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Tin tức",
                    "Bất động sản",
                    "Kiến thức pháp lý",
                    "Sổ đỏ sổ hồng",
                    "Thị trường",
                    "Tư vấn đầu tư",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="bg-neutral-50 hover:bg-red-50 border border-neutral-200/60 text-neutral-600 hover:text-[#B91C1C] hover:border-red-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* 4. ĐĂNG KÝ BẢN TIN */}
              <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 text-white p-5 shadow-sm text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none" />
                <div className="w-8 h-8 bg-white/10 flex items-center justify-center mx-auto mb-3">
                  <FaEnvelope className="text-sm text-white" />
                </div>
                <h4 className="font-bold text-xs uppercase tracking-wider mb-2">Đăng ký Nhận Tin Mới</h4>
                <p className="text-[9px] text-white/80 leading-relaxed mb-4">
                  Cập nhật các chính sách pháp luật, biến động thị trường BĐS nhanh nhất.
                </p>
                <div className="space-y-2">
                  <input
                     type="email"
                     placeholder="Địa chỉ Email của bạn..."
                     className="w-full bg-white/10 border border-white/20 text-xs px-3 py-2 text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-white/50"
                  />
                  <button
                    className="w-full bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-[10px] uppercase tracking-widest py-2.5 transition-colors shadow-sm"
                  >
                    Đăng ký ngay
                  </button>
                </div>
              </div>

            </div>
          </motion.aside>
        </div>
      </div>

      <style jsx global>{`
        /* Reset phông chữ của SunEditor/postData về phông mặc định của website */
        .post-content,
        .post-content *,
        .sun-editor-editable,
        .sun-editor-editable * {
          font-family: inherit !important;
        }

        .post-content iframe,
        .post-content video {
          width: 100% !important;
          aspect-ratio: 16/9;
          height: auto !important;
          margin: 1.5rem 0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .post-content img {
          margin: 1.5rem 0;
          max-width: 100%;
          height: auto;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .post-content h2 {
          font-size: 1.45rem;
          font-weight: 700;
          margin-top: 2rem;
          margin-bottom: 1rem;
          color: #1A1A2E;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #f3f4f6;
        }

        .post-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-top: 1.5rem;
          margin-bottom: 1rem;
          color: #1A1A2E;
        }

        .post-content p {
          margin-bottom: 1.25rem;
          line-height: 1.8;
          font-size: 1rem;
          color: #4b5563;
        }

        .post-content blockquote {
          border-left: 4px solid #1A1A2E;
          padding: 1rem 1.25rem;
          font-style: italic;
          margin: 1.5rem 0;
          background-color: #f9fafb;
        }
      `}</style>
    </div>
  );
}
