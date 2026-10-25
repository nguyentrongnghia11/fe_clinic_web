import { useQuery } from "@tanstack/react-query";
import { trainingService } from "../services/training.service";

export const trainingKeys = {
  articles: (page: number, limit: number) => ["training", "articles", page, limit] as const,
};

const queryOptions = { staleTime: 5 * 60_000, retry: 1 };

export const useTrainingArticles = (page: number = 1, limit: number = 24) =>
  useQuery({
    queryKey: trainingKeys.articles(page, limit),
    queryFn: () => trainingService.getTrainingArticles(page, limit),
    ...queryOptions,
  });
