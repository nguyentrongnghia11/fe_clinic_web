"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { usePaginatedPosts } from "./hooks/usePost";
import { Post, PostStatus } from "./models/post.model";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { SAMPLE_POSTS, CATEGORIES } from "./mocks/post.mock";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const cardVariant: Variants = {
  hidden: { opacity: 0, y: 25 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const PostListClient: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Tất cả");
  const limit = 9; // 3 spotlight + 6 grid items

  // Fetch real posts using the react-query hook
  const { data: apiData, isLoading, error } = usePaginatedPosts(page, limit);

  const [postsList, setPostsList] = useState<Post[]>(SAMPLE_POSTS);
  const [totalPosts, setTotalPosts] = useState(SAMPLE_POSTS.length);
  const [isUsingMock, setIsUsingMock] = useState(false);

  // Fallback system to show beautiful mock data if API fails, is empty, or loading initially
  useEffect(() => {
    if (apiData && apiData.data && apiData.data.length > 0) {
      setPostsList(apiData.data);
      setTotalPosts(apiData.total);
      setIsUsingMock(false);
    } else {
      setIsUsingMock(true);
      // Simulate pagination and filtering on mock data
      let result = [...SAMPLE_POSTS];
      if (selectedCategory !== "Tất cả") {
        result = result.filter((post) =>
          post.category?.main?.includes(selectedCategory)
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
  }, [apiData, page, searchTerm, selectedCategory]);

  const totalPages = Math.ceil(totalPosts / limit) || 1;

  // Set page back to 1 when search or category changes
  const handleCategorySelect = (categoryName: string) => {
    if (categoryName === "Tất cả") {
      window.location.href = "/tin-tuc/danh-muc";
      return;
    }
    setSelectedCategory(categoryName);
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

  // Divide current posts list: Post 0-2 is Spotlight grid on Page 1, rest goes to the grid
  const showSpotlight = page === 1 && postsList.length >= 3;
  const spotlightPosts = showSpotlight ? postsList.slice(0, 3) : [];
  const gridPosts = showSpotlight ? postsList.slice(3) : postsList;

  // Featured news for sidebar (latest 5 posts from sample/API)
  const featuredPosts = SAMPLE_POSTS.slice(0, 5);

  return (
    <div className="w-full bg-white min-h-screen text-[#1A1A2E] font-sans pb-10 pt-4">

      {/* 1. TIÊU ĐỀ TRANG TRUNG TÂM (Nền sáng) */}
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
            Tin tức & Kiến thức Y khoa
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-xs md:text-sm font-normal text-neutral-500 max-w-2xl mx-auto leading-relaxed"
          >
            Cập nhật các kiến thức y khoa thường thức, dinh dưỡng và lối sống khỏe mạnh từ chuyên gia
          </motion.p>
        </motion.div>
      </section>

      {/* 3. 6 DANH MỤC Ở GIỮA - CĂN GIỮA, KHÔNG ICON, KHÔNG BẬT XEM THÊM */}
      <section className="container-luxury pb-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full border-b border-neutral-200/60 pb-0"
        >
          <div className="w-full">
            {/* Scroll container for categories */}
            <div className="overflow-x-auto scrollbar-hide w-full">
              <div className="flex items-center gap-4 sm:gap-8 justify-start sm:justify-center min-w-max pb-2 px-2 sm:px-0">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => handleCategorySelect(cat.name)}
                    className={`flex items-center pb-2 pt-2 text-xs sm:text-sm font-light uppercase tracking-wider transition-all border-b-2 -mb-px whitespace-nowrap cursor-pointer ${selectedCategory === cat.name
                        ? "border-emerald-700 text-emerald-800 font-bold"
                        : "border-transparent text-neutral-600 hover:text-emerald-700"
                      }`}
                  >
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* MAIN LAYOUT - DÙNG CONTAINER-LUXURY ĐỂ FULL PAGE ĐỀU ĐẸP */}
      <section className="container-luxury pt-2">
        <div className="space-y-6">

          {/* 4. TRUNG TÂM - BÀI VIẾT MỚI NHẤT DẠNG GRID (3 BÀI TIÊU ĐIỂM) */}
          {showSpotlight && spotlightPosts.length >= 3 && (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              className="w-full pb-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Spotlight 1: Left Article (2/3 width) */}
                <div className="lg:col-span-8 flex flex-col group">
                  <div className="space-y-4">
                    {/* Cover Image */}
                    <Link
                      href={`/${spotlightPosts[0].slug}`}
                      className="block relative aspect-[1.618/1] overflow-hidden bg-neutral-100 border border-neutral-200/40"
                    >
                      <img
                        src={getThumbnailPath(spotlightPosts[0].thumbnail)}
                        alt={spotlightPosts[0].name}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      />
                    </Link>

                    <div className="space-y-2">
                      {/* Plain blue Category text (under the image, bottom-left) */}
                      {spotlightPosts[0].category?.main?.[0] && (
                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                          {spotlightPosts[0].category.main[0]}
                        </div>
                      )}

                      <Link href={`/${spotlightPosts[0].slug}`}>
                        <h2 className="text-xl md:text-2xl font-bold text-[#1A1A2E] hover:text-neutral-600 transition-colors leading-tight">
                          {spotlightPosts[0].name}
                        </h2>
                      </Link>

                      <p className="text-neutral-500 text-sm leading-relaxed line-clamp-3">
                        {spotlightPosts[0].excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-neutral-100 flex items-center gap-3 text-xs text-neutral-400 mt-4">
                    <span className="font-semibold text-neutral-600">{spotlightPosts[0].author || "VitaCare"}</span>
                    <span>•</span>
                    <span>{new Date(spotlightPosts[0].publishedDate).toLocaleDateString("vi-VN")}</span>
                  </div>
                </div>

                {/* Spotlight 2 & 3: Right Column Articles (1/3 width, stacked) */}
                <div className="lg:col-span-4 flex flex-col justify-start gap-6">
                  {[spotlightPosts[1], spotlightPosts[2]].map((post, idx) => (
                    <div key={post._id || idx} className="flex flex-col group">
                      <div className="space-y-3">
                        {/* Cover Image */}
                        <Link
                          href={`/${post.slug}`}
                          className="block relative aspect-[1.77/1] overflow-hidden bg-neutral-100 border border-neutral-200/40"
                        >
                          <img
                            src={getThumbnailPath(post.thumbnail)}
                            alt={post.name}
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                          />
                        </Link>

                        <div className="space-y-1">
                          {/* Plain blue Category text */}
                          {post.category?.main?.[0] && (
                            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                              {post.category.main[0]}
                            </div>
                          )}

                          <Link href={`/${post.slug}`}>
                            <h3 className="text-sm sm:text-[15px] font-bold text-[#1A1A2E] hover:text-neutral-600 transition-colors leading-snug line-clamp-2">
                              {post.name}
                            </h3>
                          </Link>

                          {post.excerpt && (
                            <p className="text-neutral-500 text-xs leading-relaxed line-clamp-2 mt-1">
                              {post.excerpt}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-[11px] text-neutral-400 font-semibold uppercase tracking-wider mt-2 pt-2 border-t border-neutral-50/60">
                        By {post.author || "VitaCare"} • {new Date(post.publishedDate).toLocaleDateString("vi-VN")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* GRID LAYOUT: LEFT IS REMAINING POSTS, RIGHT IS FEATURED SIDEBAR */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">

            {/* LEFT: 3-COLUMN REMAINING POSTS GRID & PAGINATION */}
            <div className="lg:col-span-9 space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#1A1A2E] border-l-4 border-[#1A1A2E] pl-3 mb-3">
                Các tin bài khác
              </h3>

              {gridPosts.length === 0 ? (
                <div className="bg-white rounded-none p-8 text-center border border-neutral-200/60 shadow-sm">
                  <p className="text-neutral-500 text-xs font-medium">Không tìm thấy bài viết nào khác.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {gridPosts.map((post) => (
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
                          <Link href={`/${post.slug}`} className="block relative aspect-[1.618/1] overflow-hidden bg-neutral-100 border border-neutral-200/40">
                            <img
                              src={getThumbnailPath(post.thumbnail)}
                              alt={post.name}
                              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                            />
                          </Link>

                          {/* Body (no outer padding needed since card border is removed) */}
                          <div className="space-y-2 pt-2">
                            {/* Category text in muted green below image */}
                            {post.category?.main?.[0] && (
                              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                {post.category.main[0]}
                              </div>
                            )}

                            <Link href={`/${post.slug}`}>
                              <h4 className="text-sm md:text-[15px] font-bold text-[#1A1A2E] line-clamp-2 leading-snug group-hover:text-neutral-600 transition-colors">
                                {post.name}
                              </h4>
                            </Link>

                            <p className="text-neutral-500 text-[13px] leading-relaxed line-clamp-3">
                              {post.excerpt}
                            </p>

                            {/* Author/Date metadata sitting closely beneath the excerpt */}
                            <div className="flex items-center gap-3 text-[11px] text-neutral-400 font-semibold pt-1">
                              <span>{post.author || "VitaCare"}</span>
                              <span>•</span>
                              <span>{new Date(post.publishedDate).toLocaleDateString("vi-VN")}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* 5. BE-COMPATIBLE PAGINATION */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-4">
                      {/* Prev */}
                      <button
                        onClick={handlePrevPage}
                        disabled={page === 1}
                        className="w-8 h-8 rounded-lg bg-white border border-neutral-200 text-neutral-600 flex items-center justify-center hover:border-emerald-700 hover:text-emerald-700 disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer"
                        aria-label="Trang trước"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      {/* Numbers */}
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

                      {/* Next */}
                      <button
                        onClick={handleNextPage}
                        disabled={page === totalPages}
                        className="w-8 h-8 rounded-lg bg-white border border-neutral-200 text-neutral-600 flex items-center justify-center hover:border-emerald-700 hover:text-emerald-700 disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer"
                        aria-label="Trang sau"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* RIGHT: FEATURED NEWS SIDEBAR */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#1A1A2E] border-l-4 border-emerald-600 pl-3 mb-3">
                Tin nổi bật
              </h3>

              <div className="bg-white border border-neutral-200/60 rounded-xl p-4 shadow-sm space-y-4">
                {featuredPosts.map((post) => (
                  <div
                    key={post._id}
                    className="flex gap-3 pb-3 border-b border-neutral-100 last:border-0 last:pb-0 group"
                  >
                    {/* Image thumbnail on the left */}
                    <Link href={`/${post.slug}`} className="w-16 h-12 relative overflow-hidden shrink-0 block bg-neutral-100 rounded-lg">
                      <img
                        src={getThumbnailPath(post.thumbnail)}
                        alt={post.name}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      />
                    </Link>

                    {/* Title and info on the right */}
                    <div className="space-y-1">
                      <Link href={`/${post.slug}`}>
                        <h4 className="text-[11px] font-bold text-[#1A1A2E] group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
                          {post.name}
                        </h4>
                      </Link>

                      <div className="flex items-center gap-2 text-[9px] text-neutral-400 font-semibold">
                        <span>{new Date(post.publishedDate).toLocaleDateString("vi-VN")}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
};

export { default as PostDetailClient } from "./components/PostDetailClient";
export { default as CategorySidebarList } from "./components/CategorySidebarList";
export { PostListClient };

export default PostListClient;
