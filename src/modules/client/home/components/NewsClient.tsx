"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAllPosts } from "@/modules/client/post/hooks/usePost";
import { getThumbnailPath } from "@/utils/getThumbnailPath";
import { ArrowRight, CalendarBlank } from "@phosphor-icons/react";

const NewsClient = () => {
  const { data: posts = [], isLoading } = useAllPosts(1, 12);
  const featured = posts.slice(0, 4);
  const latest = posts.slice(4, 12);

  if (isLoading) {
    return (
      <section className="w-full py-20 bg-cream-gradient">
        <div className="container-luxury">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-neutral-200 rounded-2xl h-48 mb-4" />
                <div className="bg-neutral-200 h-4 rounded w-3/4 mb-2" />
                <div className="bg-neutral-200 h-3 rounded w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!featured.length) return null;

  return (
    <section className="w-full py-20 lg:py-28 bg-cream-gradient overflow-hidden">
      <div className="container-luxury">
        {/* Header */}
        <motion.div
          className="flex flex-col items-center text-center mb-14"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-accent mx-auto" />
          <h2 className="section-heading">
            Tin Tức <span className="text-gradient-gold">Mới Nhất</span>
          </h2>
          <p className="section-subheading max-w-2xl">
            Cập nhật tin tức bất động sản, xu hướng thị trường và sự kiện nổi bật
          </p>
        </motion.div>

        {/* Featured Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {featured.map((post, index) => (
            <motion.div
              key={post._id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link
                href={`/${post.slug}`}
                className="group block bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-luxury transition-all duration-300 hover:-translate-y-1 h-full"
              >
                <div className="relative overflow-hidden aspect-[4/3]">
                  <img
                    src={getThumbnailPath(post.thumbnail)}
                    alt={post.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {post.category?.main?.[0] && (
                    <div className="absolute top-3 left-3">
                      <span className="badge-gold text-xs">
                        {post.category.main[0]}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-charcoal-800 text-sm mb-2 line-clamp-2 group-hover:text-gold-600 transition-colors leading-snug">
                    {post.name}
                  </h3>
                  <p className="text-neutral-500 text-xs line-clamp-2 mb-4 leading-relaxed">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                      <CalendarBlank className="text-[10px]" size={11} />
                      {new Date(post.publishedDate).toLocaleDateString("vi-VN")}
                    </div>
                    <span className="text-xs text-gold-600 font-semibold flex items-center gap-1 group-hover:gap-1.5 transition-all">
                      Đọc tiếp
                      <ArrowRight
                        className="text-[10px] group-hover:translate-x-0.5 transition-transform"
                        size={11}
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Latest News */}
        {latest.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {latest.map((post, index) => (
              <motion.div
                key={post._id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link
                  href={`/${post.slug}`}
                  className="group flex gap-4 p-4 bg-white rounded-xl hover:bg-gold-50 transition-colors"
                >
                  <img
                    src={getThumbnailPath(post.thumbnail)}
                    alt={post.name}
                    className="w-20 h-20 object-cover rounded-xl shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-charcoal-800 line-clamp-2 group-hover:text-gold-600 transition-colors leading-snug mb-2">
                      {post.name}
                    </h4>
                    <div className="flex items-center gap-1 text-xs text-neutral-400">
                      <CalendarBlank className="text-[10px]" size={11} />
                      {new Date(post.publishedDate).toLocaleDateString("vi-VN")}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* View All Button */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Link
            href="/posts"
            className="btn-primary"
          >
            Xem tất cả tin tức
            <ArrowRight size={14} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default NewsClient;
