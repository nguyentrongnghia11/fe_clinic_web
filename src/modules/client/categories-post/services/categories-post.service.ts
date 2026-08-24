import { apiClient, unwrapNestResponse } from "@/lib/api-client";
import { CategoryPost } from "../models/categories-post.model";

// 📚 Kiểu dữ liệu phân trang cho categories
export interface PaginatedCategories {
  data: CategoryPost[];
  total: number;
}

export const CategoryPostService = {
  /**
   * 🔍 Lấy danh sách categories có phân trang
   * @param page Trang muốn lấy (bắt đầu từ 1)
   * @param limit Số bản ghi/trang (mặc định 10)
   * @returns { data, total }
   */
  getCategories: async (
    page: number,
    limit: number = 10
  ): Promise<PaginatedCategories> => {
    const res = await apiClient.get<any>("/categories-postapi", {
      params: { page, limit },
    });
    const result = unwrapNestResponse(res.data);
    return {
      data: Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [],
      total: result?.total || (Array.isArray(result) ? result.length : 0),
    };
  },

  /**
   * ✨ Lấy tất cả categories bằng cách lặp phân trang
   * @returns Mảng đầy đủ CategoryPost
   */
  getAllCategories: async (): Promise<CategoryPost[]> => {
    const all: CategoryPost[] = [];
    let page = 1;
    const limit = 10;

    while (true) {
      const { data } = await CategoryPostService.getCategories(page, limit);
      all.push(...data);
      if (data.length < limit) break; // hết trang
      page++;
    }

    return all;
  },
};

// 👇 Xuất thẳng cho hook dùng
export const getCategories = CategoryPostService.getCategories;
export const getAllCategories = CategoryPostService.getAllCategories;
