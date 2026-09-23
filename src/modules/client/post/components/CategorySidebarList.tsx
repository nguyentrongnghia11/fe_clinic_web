"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { usePaginatedPosts } from "../hooks/usePost";
import { Post, PostStatus } from "../models/post.model";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const cardVariant: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

import { SAMPLE_POSTS, CATEGORY_TREE, TreeCategory } from "../mocks/post.mock";

const CategorySidebarList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  // Selected category state (can be main or sub)
  const [activeCategory, setActiveCategory] = useState<string>("Tất cả");
  const [activeSub, setActiveSub] = useState<string>("");
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    "Tin tức": true,
    "Hướng dẫn": true,
  });

  const limit = 6;
  const { data: apiData, isLoading } = usePaginatedPosts(page, limit);

  const [postsList, setPostsList] = useState<Post[]>(SAMPLE_POSTS);
  const [totalPosts, setTotalPosts] = useState(SAMPLE_POSTS.length);
  const [isUsingMock, setIsUsingMock] = useState(false);

  // Sync / Fallback logic
  useEffect(() => {
    if (apiData && apiData.data && apiData.data.length > 0) {
      setPostsList(apiData.data);
      setTotalPosts(apiData.total);
      setIsUsingMock(false);
    } else {
      setIsUsingMock(true);
      let result = [...SAMPLE_POSTS];

      if (activeCategory !== "Tất cả") {
        result = result.filter((post) =>
          post.category?.main?.includes(activeCategory)
        );
      }

      if (activeSub) {
        result = result.filter((post) =>
          post.category?.sub?.includes(activeSub)
        );
      }

      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        result = result.filter(
          (post) =>
            post.name.toLowerCase().includes(query) ||
            post.excerpt?.toLowerCase().includes(query)
        );
      }

      setTotalPosts(result.length);
      const startIdx = (page - 1) * limit;
      setPostsList(result.slice(startIdx, startIdx + limit));
    }
  }, [apiData, page, searchTerm, activeCategory, activeSub]);

  const totalPages = Math.ceil(totalPosts / limit) || 1;

  const toggleExpand = (categoryName: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryName]: !prev[categoryName],
    }));
  };

  const handleSelectMainCategory = (categoryName: string) => {
    setActiveCategory(categoryName);
    setActiveSub(""); // clear sub
    setPage(1);
  };

  const handleSelectSubCategory = (categoryName: string, subName: string) => {
    setActiveCategory(categoryName);
    setActiveSub(subName);
    setPage(1);
  };

  const handleResetFilter = () => {
    setActiveCategory("Tất cả");
    setActiveSub("");
    setSearchTerm("");
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage((prev) => prev + 1);
  };

  const getThumbnailPath = (thumbnail: string): string => {
    if (!thumbnail) return "/imgs/banner/moigioibatdongsansodo2.jpg";
    const path = Array.isArray(thumbnail) ? thumbnail[0] : thumbnail;
    if (typeof path === "string" && /^(https?:\/\/)/.test(path)) return path;
    if (typeof path === "string" && path.startsWith("/uploads")) {
      const serverUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/v1\/?$/, "");
      return `${serverUrl}${path}`;
    }
    return path;
  };

  // Featured news for sidebar (latest 5 posts)
  const featuredPosts = SAMPLE_POSTS.slice(0, 5);

  return (
    <div className="w-full bg-white min-h-screen text-[#1A1A2E] font-sans pb-10 pt-4">

      {/* Breadcrumb & Sleek Back Button at the Top */}
      <section className="container-luxury pb-2 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2 border-b border-neutral-100 pb-3">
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
                Danh mục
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
      </section>

      {/* 1. HEADER CĂN GIỮA */}
      <section className="container-luxury py-3 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto"
          variants={staggerContainer}
        >
          <motion.h1
            variants={fadeInUp}
            className="text-2xl md:text-3xl font-bold text-[#1A1A2E] leading-tight uppercase tracking-wider mb-2"
          >
            Tin tức &amp; Kiến thức Y khoa
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-xs md:text-sm font-normal text-neutral-500 max-w-2xl mx-auto leading-relaxed"
          >
            Cập nhật xu hướng y học, kiến thức chăm sóc sức khỏe và lối sống lành mạnh từ VitaCare
          </motion.p>
        </motion.div>
      </section>

      {/* 2. CHIA BỐ CỤC: TRÁI LÀ MENU DANH MỤC CÂY, PHẢI LÀ NỘI DUNG */}
      <section className="container-luxury">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* CỘT TRÁI: DỰNG FULL MENU KÈM MENU CON (CATEGORIES SIDEBAR) */}
          <div className="lg:col-span-3 bg-white border border-neutral-200/60 rounded-xl p-5 shadow-sm space-y-4 lg:sticky lg:top-24">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A2E] mb-3 pb-2.5 border-b border-neutral-100/80">
                Chuyên mục Tin tức
              </h3>

              <div className="space-y-2">
                {/* Reset button: Tất cả */}
                <button
                  onClick={handleResetFilter}
                  className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg text-left text-[14px] font-extrabold uppercase tracking-wider transition-all border-l-2 cursor-pointer ${activeCategory === "Tất cả"
                    ? "bg-emerald-700 text-white border-emerald-600 shadow-sm"
                    : "bg-neutral-50 border-neutral-100 text-neutral-700 hover:bg-neutral-100 border-transparent"
                    }`}
                >
                  <span>Tất cả bài viết</span>
                </button>

                {/* Categories tree menu */}
                {CATEGORY_TREE.map((category) => {
                  const isExpanded = !!expandedCategories[category.name];
                  const isActiveCategory = activeCategory === category.name && !activeSub;
                  const isParentOfActiveSub = activeCategory === category.name && !!activeSub;

                  return (
                    <div key={category.name} className="border border-neutral-100 rounded-lg overflow-hidden bg-neutral-50/50">
                      {/* Main category header bar */}
                      <div className="flex items-center justify-between p-1.5">
                        <button
                          onClick={() => handleSelectMainCategory(category.name)}
                          className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-[14px] font-extrabold text-left transition-all border-l-2 cursor-pointer ${isActiveCategory
                            ? "bg-neutral-100 text-emerald-700 border-emerald-600"
                            : isParentOfActiveSub
                              ? "text-[#1A1A2E] border-[#1A1A2E]/30"
                              : "text-neutral-700 hover:text-emerald-700 border-transparent"
                            }`}
                        >
                          <span className="line-clamp-1">{category.name}</span>
                        </button>

                        <button
                          onClick={() => toggleExpand(category.name)}
                          className="p-2 hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 rounded-lg transition-colors cursor-pointer"
                          aria-label={isExpanded ? "Collapse" : "Expand"}
                        >
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      {/* Sub-menu drawer with animation */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white border-t border-neutral-100/50 px-4 py-2.5 space-y-2"
                          >
                            {category.subs.map((sub) => {
                              const isActiveSub = activeCategory === category.name && activeSub === sub.name;
                              return (
                                <button
                                  key={sub.name}
                                  onClick={() => handleSelectSubCategory(category.name, sub.name)}
                                  className={`w-full flex items-center gap-2 pl-3 py-2 text-sm font-bold text-left rounded-lg transition-all border-l-2 cursor-pointer ${isActiveSub
                                    ? "text-emerald-700 bg-emerald-50/50 border-emerald-600 translate-x-1"
                                    : "text-neutral-700 hover:text-neutral-950 hover:translate-x-1 border-transparent"
                                    }`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full transition-all ${isActiveSub ? "bg-emerald-600 scale-110" : "bg-neutral-300"}`} />
                                  <span className="line-clamp-1">{sub.name}</span>
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: SEARCH VÀ GRID BÀI VIẾT */}
          <div className="lg:col-span-9 space-y-4">
            {/* Search và Path hiển thị danh mục */}
            <div className="bg-white border border-neutral-200/60 rounded-xl p-4 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                {/* Dynamic path */}
                <div className="flex-1 flex items-center gap-1.5 text-xs text-neutral-400 font-semibold px-1">
                  <span>Danh mục:</span>
                  <span className="text-neutral-600 hover:underline cursor-pointer" onClick={handleResetFilter}>Tin tức</span>
                  <span>/</span>
                  <span className="text-neutral-950 font-extrabold uppercase tracking-wide">
                    {activeCategory} {activeSub ? `> ${activeSub}` : ""}
                  </span>
                </div>

                {/* Sub search input */}
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Tìm trong danh mục..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="w-full pl-9 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-xs text-[#1A1A2E] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>

            {/* Grid 2 cột */}
            <div className="w-full space-y-4">
              {postsList.length === 0 ? (
                <div className="bg-white rounded-xl p-16 text-center border border-neutral-200/60 shadow-sm">
                  <p className="text-neutral-500 text-sm font-medium">Không tìm thấy bài viết nào trong mục này.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {postsList.map((post) => (
                      <motion.div
                        key={post._id}
                        variants={cardVariant}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="group flex flex-col space-y-3"
                      >
                        <div>
                          {/* Image */}
                          <Link href={`/${post.slug}`} className="block relative aspect-[1.618/1] overflow-hidden bg-neutral-100 border border-neutral-200/40 rounded-lg">
                            <img
                              src={getThumbnailPath(post.thumbnail)}
                              alt={post.name}
                              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                            />
                          </Link>

                          {/* Body */}
                          <div className="space-y-2 pt-2">
                            {post.category?.main?.[0] && (
                              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                {post.category.main[0]}
                              </div>
                            )}

                            <Link href={`/${post.slug}`}>
                              <h4 className="text-sm sm:text-[15px] font-bold text-[#1A1A2E] line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
                                {post.name}
                              </h4>
                            </Link>

                            <p className="text-neutral-500 text-[13px] leading-relaxed line-clamp-3">
                              {post.excerpt}
                            </p>

                            {/* Author/Date metadata */}
                            <div className="flex items-center gap-3 text-[11px] text-neutral-400 font-semibold pt-1">
                              <span>{post.author || "VitaCare Clinic"}</span>
                              <span>•</span>
                              <span>{new Date(post.publishedDate).toLocaleDateString("vi-VN")}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-4">
                      <button
                        onClick={handlePrevPage}
                        disabled={page === 1}
                        className="w-8 h-8 rounded-lg bg-white border border-neutral-200 text-neutral-600 flex items-center justify-center hover:border-emerald-700 hover:text-emerald-700 disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      {Array.from({ length: totalPages }).map((_, i) => {
                        const pageNum = i + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={`w-8 h-8 rounded-lg font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${page === pageNum
                              ? "bg-emerald-700 text-white shadow-sm"
                              : "bg-white border border-neutral-200 text-neutral-600 hover:border-emerald-700 hover:text-emerald-700"
                              }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}

                      <button
                        onClick={handleNextPage}
                        disabled={page === totalPages}
                        className="w-8 h-8 rounded-lg bg-white border border-neutral-200 text-neutral-600 flex items-center justify-center hover:border-emerald-700 hover:text-emerald-700 disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default CategorySidebarList;
