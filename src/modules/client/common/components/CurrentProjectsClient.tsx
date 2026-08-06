"use client";
// components/CurrentProjectsClient.tsx

import React from "react";
import Link from "next/link";
import { CalendarBlank, Tag, ArrowRight } from "@phosphor-icons/react";
import { useAllPosts } from "../../post/hooks/usePost";
import { getThumbnailPath } from "@/utils/getThumbnailPath";

/* ---------- helper hiển thị dòng info ---------- */
type InfoProps = { icon: React.ReactNode; text: string };
function InfoItem({ icon, text }: InfoProps) {
  return (
    <div className="flex items-start mb-2">
      <span className="text-secondary mt-1 mr-2">{icon}</span>
      <span className="text-sm text-gray-600">{text}</span>
    </div>
  );
}

/* ---------- skeleton khi đang tải ---------- */
function PostCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-custom overflow-hidden animate-pulse motion-reduce:animate-none">
      <div className="w-full h-48 bg-neutral-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-neutral-200 rounded w-3/4" />
        <div className="h-3 bg-neutral-200 rounded w-1/2" />
        <div className="h-3 bg-neutral-200 rounded w-1/3" />
      </div>
    </div>
  );
}

/* ---------- component chính ---------- */
const CurrentProjectsClient = () => {
  const { data: posts = [], isLoading, error } = useAllPosts();
  const top12Posts = posts.slice(0, 12);

  return (
    <section className="w-full py-12 md:py-16 bg-gray-100">
      <div className="container mx-auto px-3 sm:px-4 lg:px-6">
        <h2
          className="text-2xl md:text-3xl font-bold mb-8 text-center text-primary"
          data-aos="fade-up"
        >
          BÀI VIẾT MỚI NHẤT
        </h2>

        {error && (
          <div className="text-center text-red-500 py-10">
            Lỗi: {(error as Error).message}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {top12Posts.map((post, idx) => (
              <div
                key={post._id}
                className="bg-white rounded-lg shadow-custom overflow-hidden group transition-all duration-500 hover:shadow-2xl hover:-translate-y-2"
                data-aos="fade-up"
                data-aos-delay={150 + idx * 50}
              >
                <Link href={`/${post.slug}`}>
                  <div className="relative">
                    <img
                      src={getThumbnailPath(post.thumbnail)}
                      alt={post.name}
                      className="w-full h-48 object-cover transition-transform duration-500"
                    />
                  </div>

                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 hover:text-primary transition-colors line-clamp-2">
                      <div>{post.name}</div>
                    </h3>

                    <InfoItem
                      icon={<CalendarBlank />}
                      text={new Date(post.publishedDate).toLocaleDateString(
                        "vi-VN",
                      )}
                    />
                    <InfoItem
                      icon={<Tag />}
                      text={post.category?.main?.[0] || "Chưa phân loại"}
                    />

                    <div className="flex justify-between items-center">
                      <div className="text-primary font-medium hover:text-secondary transition-colors flex items-center">
                        Chi tiết <ArrowRight className="ml-2" />
                      </div>
                      <span className="text-sm font-medium text-primary">
                        #{post.slug.slice(0, 6)}
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CurrentProjectsClient;
