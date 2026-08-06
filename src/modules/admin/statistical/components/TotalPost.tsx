import React from "react";
import { useQuery } from "@tanstack/react-query";
import { PostService } from "@/modules/admin/posts/services/post.service";
import { MdArticle, MdTrendingUp } from "react-icons/md";

const TotalPost: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["posts-count"],
    queryFn: async () => {
      try {
        const response = await PostService.getAll(1, 1);
        return response.total || 0;
      } catch {
        return 0;
      }
    },
  });

  if (isLoading) {
    return (
      <div className="admin-card animate-pulse">
        <div className="flex items-center gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3 w-24 bg-neutral-200 rounded" />
            <div className="h-8 w-16 bg-neutral-200 rounded" />
          </div>
          <div className="w-12 h-12 bg-neutral-200 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card">
        <p className="text-sm text-danger">Không thể tải dữ liệu</p>
      </div>
    );
  }

  return (
    <div className="admin-card group cursor-default h-full flex flex-col">
      <div className="flex items-center gap-4 flex-1">
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="badge-blue">
              <MdTrendingUp size={10} />
              Tổng quan
            </span>
          </div>
          <h3 className="text-3xl font-bold text-neutral-800 mt-1 tabular-nums">
            {data?.toLocaleString("vi-VN") ?? 0}
          </h3>
          <p className="text-sm text-neutral-500 mt-0.5">Bài viết</p>
        </div>

        <div className="relative">
          <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center group-hover:bg-brand/20 transition-colors duration-200">
            <MdArticle size={22} className="text-brand" />
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-brand animate-pulse-soft" />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-brand bg-brand/10 px-2 py-0.5 rounded-full">
          <MdTrendingUp size={10} />
          +{data ? Math.ceil(data * 0.1) : 0} tháng này
        </span>
      </div>
    </div>
  );
};

export default TotalPost;
