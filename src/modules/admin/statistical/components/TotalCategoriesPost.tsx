import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CategoryPostService } from "@/modules/admin/categories-posts/services/categories-post.service";
import { MdCategory, MdTrendingUp } from "react-icons/md";

const TotalCategoriesPost: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["categories-post-count"],
    queryFn: async () => {
      const result = await CategoryPostService.findAll(1, 100);
      return result.data.length;
    },
  });

  if (isLoading) {
    return (
      <div className="admin-card animate-pulse">
        <div className="flex items-center gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3 w-28 bg-neutral-200 rounded" />
            <div className="h-8 w-14 bg-neutral-200 rounded" />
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
            <span className="badge-green">
              <MdTrendingUp size={10} />
              Danh mục
            </span>
          </div>
          <h3 className="text-3xl font-bold text-neutral-800 mt-1 tabular-nums">
            {data?.toLocaleString("vi-VN") ?? 0}
          </h3>
          <p className="text-sm text-neutral-500 mt-0.5">Danh mục bài viết</p>
        </div>

        <div className="relative">
          <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center group-hover:bg-success/20 transition-colors duration-200">
            <MdCategory size={22} className="text-success" />
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-success animate-pulse-soft" />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-success bg-success/10 px-2 py-0.5 rounded-full">
          <MdTrendingUp size={10} />
          Đang hoạt động
        </span>
      </div>
    </div>
  );
};

export default TotalCategoriesPost;
