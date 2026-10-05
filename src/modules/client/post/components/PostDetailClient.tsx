"use client";

import React from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { transformSunEditorHtml } from "@/utils/transformSunEditorHtml";
import { Post, PostStatus } from "../models/post.model";
import {
  Calendar,
  ArrowLeft,
  Share2,
  Newspaper,
  Hash,
  Mail,
  ChevronRight,
  List,
  BookOpen,
  GraduationCap,
  Lightbulb,
  TrendingUp,
  Sun,
  Folder,
} from "lucide-react";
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
      const serverUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/v1\/?$/, "");
      return `${serverUrl}${path}`;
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
                <ChevronRight className="w-2.5 h-2.5" />
              </li>
              <li>
                <Link href="/tin-tuc" className="hover:text-[#1A1A2E] transition-colors">
                  Tin tức
                </Link>
              </li>
              <li>
                <ChevronRight className="w-2.5 h-2.5" />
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
              className="inline-flex items-center gap-1.5 text-[#1A1A2E] hover:text-emerald-700 font-extrabold text-[10px] uppercase tracking-widest transition-all border border-neutral-200 px-3.5 py-1.5 hover:bg-neutral-50 rounded-lg"
            >
              <ArrowLeft className="w-3 h-3" />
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
            {/* Dynamic TOC Block for mobile screens */}
            {toc.length > 0 && (
              <div className="lg:hidden block bg-neutral-50 border border-neutral-200/60 p-4 space-y-3 rounded-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-200/40 pb-2 flex items-center gap-2">
                  <List className="w-3.5 h-3.5 text-emerald-700" />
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
                          ? "text-emerald-700 font-black"
                          : "text-neutral-500 hover:text-[#1A1A2E]"
                      }`}
                    >
                      {item.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <article className="border border-neutral-200/60 bg-white p-5 sm:p-8 space-y-6 rounded-xl">
              {/* Category tag & Date */}
              <div className="flex items-center gap-3">
                {post.category?.main?.[0] && (
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    {post.category.main[0]}
                  </span>
                )}
                <span className="text-xs font-semibold text-neutral-400 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-neutral-400" />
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
                  Tác giả: <span className="text-neutral-800 font-extrabold">{post.author || "Ban biên tập VitaCare Clinic"}</span>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Đã sao chép liên kết bài viết!");
                  }}
                  className="flex items-center gap-1.5 text-neutral-800 hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>CHIA SẺ BÀI VIẾT</span>
                </button>
              </div>

              {/* Featured Image */}
              <div className="relative w-full aspect-[2/1] overflow-hidden bg-neutral-100 border border-neutral-200/40 rounded-lg">
                <img
                  src={getThumbnailPath(post.thumbnail)}
                  alt={post.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Excerpt */}
              {post.excerpt && (
                <div className="p-4 bg-emerald-50/50 border-l-4 border-emerald-600 text-sm font-semibold text-neutral-600 leading-relaxed italic rounded-r-lg">
                  {post.excerpt}
                </div>
              )}

              {/* Chi tiết nội dung bài viết */}
              <div className="prose max-w-none text-[#1A1A2E] overflow-x-auto">
                <div
                  className="sun-editor sun-editor-editable post-content"
                  dangerouslySetInnerHTML={{
                    __html: transformSunEditorHtml(processedPostData),
                  }}
                />
              </div>
            </article>

            {/* Bài viết liên quan */}
            <div className="border border-neutral-200/60 bg-white p-5 sm:p-8 space-y-6 rounded-xl">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A2E] border-l-4 border-emerald-600 pl-3">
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
                        className="w-24 h-16 sm:w-32 sm:h-20 relative overflow-hidden shrink-0 bg-neutral-100 border border-neutral-200/40 rounded-lg"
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
                          <h4 className="text-xs sm:text-sm font-black text-[#1A1A2E] group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
                            {recent.name}
                          </h4>
                        </Link>
                        <p className="text-[11px] text-neutral-500 line-clamp-2 hidden sm:block leading-relaxed">
                          {recent.excerpt}
                        </p>
                        <p className="text-[9px] text-neutral-400 font-semibold flex items-center gap-1.5 mt-1">
                          <Calendar className="w-3 h-3 text-emerald-700" />
                          {new Date(recent.publishedDate).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </motion.div>

          {/* CỘT PHẢI: SIDEBAR */}
          <motion.aside
            className="lg:col-span-4 space-y-6"
            initial="hidden"
            animate="visible"
            variants={slideInRight}
          >
            <div className="space-y-6 lg:sticky lg:top-24">
              {/* 1. MỤC LỤC BÀI VIẾT */}
              {toc.length > 0 && (
                <div className="hidden lg:block bg-white border border-neutral-200/60 p-5 shadow-sm space-y-4 rounded-xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-100 pb-3 flex items-center gap-2">
                    <List className="w-3.5 h-3.5 text-emerald-700" />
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
                            ? "text-emerald-700 font-black before:absolute before:left-[-13px] before:top-1/2 before:-translate-y-1/2 before:w-[3px] before:h-[12px] before:bg-emerald-600"
                            : "text-neutral-500 hover:text-[#1A1A2E]"
                          }`}
                      >
                        {item.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* 2. DANH MỤC CHUYÊN MỤC BÀI VIẾT */}
              <div className="bg-white border border-neutral-200/60 p-5 shadow-sm space-y-4 rounded-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-100 pb-3 flex items-center gap-2">
                  <span>Danh mục Tin tức</span>
                </h3>
                <div className="space-y-1.5">
                  {[
                    { name: "Tin tức y tế" },
                    { name: "Kiến thức sức khỏe" },
                    { name: "Hướng dẫn khám" },
                    { name: "Cẩm nang dinh dưỡng" },
                    { name: "Bệnh học thường gặp" },
                    { name: "Chăm sóc gia đình" },
                  ].map((cat) => (
                    <Link
                      key={cat.name}
                      href={`/tin-tuc/danh-muc?category=${encodeURIComponent(cat.name)}`}
                      className="flex items-center justify-between py-2 px-2.5 bg-neutral-50 hover:bg-emerald-50 text-neutral-600 hover:text-emerald-700 text-xs font-bold uppercase tracking-wider transition-all border border-transparent hover:border-emerald-200 rounded-lg"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* 3. THẺ CHỦ ĐỀ */}
              <div className="bg-white border border-neutral-200/60 p-5 shadow-sm space-y-4 rounded-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] border-b border-neutral-100 pb-3 flex items-center gap-2">
                  <Hash className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Thẻ chủ đề</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Sức khỏe toàn diện",
                    "Khám định kỳ",
                    "Tiêm chủng",
                    "Nhi khoa",
                    "Tim mạch",
                    "Dinh dưỡng",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="bg-neutral-50 hover:bg-emerald-50 border border-neutral-200/60 text-neutral-600 hover:text-emerald-700 hover:border-emerald-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all rounded-lg"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* 4. ĐĂNG KÝ BẢN TIN */}
              <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 text-white p-5 shadow-sm text-center relative overflow-hidden rounded-xl">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none" />
                <div className="w-8 h-8 bg-white/10 flex items-center justify-center mx-auto mb-3 rounded-lg">
                  <Mail className="w-4 h-4 text-white" />
                </div>
                <h4 className="font-bold text-xs uppercase tracking-wider mb-2">Đăng ký Nhận Tin Sức Khỏe</h4>
                <p className="text-[10px] text-white/80 leading-relaxed mb-4">
                  Cập nhật kiến thức y khoa, cẩm nang sức khỏe và ưu đãi khám bệnh mới nhất từ VitaCare Clinic.
                </p>
                <div className="space-y-2">
                  <input
                     type="email"
                     placeholder="Địa chỉ Email của bạn..."
                     className="w-full bg-white/10 border border-white/20 text-xs px-3 py-2 text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded-lg"
                  />
                  <button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] uppercase tracking-widest py-2.5 transition-colors shadow-sm rounded-lg cursor-pointer"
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
