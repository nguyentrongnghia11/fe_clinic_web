import { apiClient, unwrapNestResponse } from "@/lib/api-client";
import { Post, PostStatus } from "../models/post.model";

// 📚 Kiểu dữ liệu phân trang
export interface PaginatedPosts {
  data: Post[];
  total: number;
}

export const PostService = {
  /**
   * 🔍 Lấy bài viết có phân trang (chỉ lấy bài đã duyệt và hiển thị)
   */
  getPosts: async (
    page: number,
    limit: number = 10
  ): Promise<PaginatedPosts> => {
    const res = await apiClient.get<any>("/postapi", {
      params: { page, limit, includeHidden: false },
    });
    const result = unwrapNestResponse(res.data);

    const rawData = Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [];
    const filteredData = rawData.filter(
      (post: Post) => post.status === PostStatus.Approved && post.isVisible === true
    );

    return {
      data: filteredData as Post[],
      total: filteredData.length,
    };
  },

  /**
   * 🔍 Lấy bài viết theo slug (chỉ lấy bài đã duyệt và hiển thị)
   */
  getPostBySlug: async (slug: string): Promise<Post> => {
    const res = await apiClient.get<any>(`/postapi/${slug}`, {
      params: { includeHidden: false },
    });
    const data = unwrapNestResponse<Post>(res.data);

    if (data.status !== PostStatus.Approved || data.isVisible !== true) {
      throw new Error("Bài viết không tồn tại hoặc chưa được phê duyệt");
    }

    return data;
  },
};

export const getPosts = PostService.getPosts;
export const getPostBySlug = PostService.getPostBySlug;
