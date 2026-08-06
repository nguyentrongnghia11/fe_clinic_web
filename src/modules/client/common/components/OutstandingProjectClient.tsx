"use client";
// components/FeaturedProjects.tsx

import React from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { useAllPosts } from "../../post/hooks/usePost";
import { getThumbnailPath } from "@/utils/getThumbnailPath";

/**
 * 🏗️ OutstandingProjectClient (dự án nổi bật)
 * - Hiển thị 6 bài viết mới nhất (giả định là nổi bật)
 * - Responsive grid: 2 | 3 | 4
 */
const OutstandingProjectClient = () => {
  const { data: posts = [], isLoading, error } = useAllPosts();
  const featuredPosts = posts.slice(0, 6);

  return (
    <section className="w-full py-16 px-3 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto">
        <h2
          className="text-3xl md:text-4xl font-extrabold text-center mb-12 text-primary"
          data-aos="zoom-in"
          data-aos-duration="800"
        >
          DỰ ÁN NỔI BẬT
        </h2>

        {isLoading && (
          <div className="text-center text-gray-500 py-10">
            Đang tải dữ liệu...
          </div>
        )}
        {error && (
          <div className="text-center text-red-500 py-10">
            Lỗi: {(error as Error).message}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {featuredPosts.map((p, idx) => (
            <div
              key={p._id}
              className="group relative bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-500 hover:shadow-2xl hover:-translate-y-2"
              data-aos="fade-up"
              data-aos-delay={200 + idx * 100}
            >
              <Link href={`/${p.slug}`}>
                <div className="relative">
                  <img
                    src={getThumbnailPath(p.thumbnail)}
                    alt={p.name}
                    className="w-full h-56 object-cover transition-transform duration-500"
                  />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    <div>{p.name}</div>
                  </h3>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-primary font-semibold hover:text-secondary transition-colors text-sm">
                      Chi tiết{" "}
                      <ArrowRight
                        className="ml-2 transform transition-transform group-hover:translate-x-1"
                        size={16}
                      />
                    </div>
                    <span className="text-sm font-medium text-primary">
                      {new Date(p.publishedDate).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OutstandingProjectClient;
