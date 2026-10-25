import { PostService } from "@/modules/client/post/services/post.service";
import type { Post } from "@/modules/client/post/models/post.model";

export const trainingService = {
  async getTrainingArticles(page: number = 1, limit: number = 24): Promise<Post[]> {
    const res = await PostService.getPosts(page, limit);
    return (res.data || []).filter(
      (post: Post) =>
        post.category?.main?.includes("Đào tạo") || post.category?.main?.includes("Y khoa")
    );
  },
};

export default trainingService;
