"use client";

import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { useTrainingArticles } from "../hooks/useTraining";
import { getThumbnailPath } from "@/utils/getThumbnailPath";

export const TrainingArticlesSection = () => {
  const { data: trainingPosts = [], isLoading } = useTrainingArticles(1, 24);

  return (
    <section className="py-12 sm:py-16 bg-slate-50 border-t border-slate-200">
      <div className="container-luxury">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Tài liệu & Bài viết</span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Kiến thức y khoa bổ trợ
            </h2>
          </div>
          <Link
            href="/tin-tuc"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700 hover:underline cursor-pointer"
          >
            <span>Xem tất cả tin tức y khoa</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {trainingPosts.map((post) => (
              <Link
                key={post._id}
                href={`/${post.slug}`}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={getThumbnailPath(post.thumbnail)}
                      alt={post.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-700 transition line-clamp-2 leading-snug mb-1.5">
                      {post.name}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{new Date(post.publishedDate).toLocaleDateString("vi-VN")}</span>
                  </span>
                  <span className="font-semibold text-emerald-700 group-hover:translate-x-1 transition-transform">
                    Đọc tiếp →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
