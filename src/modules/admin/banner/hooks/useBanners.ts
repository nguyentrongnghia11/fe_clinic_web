import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
  reorderBanners,
} from "../services/banner.service";
import { CreateBannerDto, UpdateBannerDto } from "../models/banner.model";

export const useBanners = () => {
  const queryClient = useQueryClient();
  const [includeHidden, setIncludeHidden] = useState(false);

  const bannersQuery = useQuery({
    queryKey: ["banners", includeHidden],
    queryFn: () => getBanners(includeHidden),
    staleTime: 1000 * 60 * 5,
  });

  const createMutation = useMutation({
    mutationFn: (dto: CreateBannerDto) => createBanner(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateBannerDto }) =>
      updateBanner(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBanner(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (items: { id: string; sortOrder: number }[]) =>
      reorderBanners(items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });

  return {
    bannersQuery,
    createMutation,
    updateMutation,
    deleteMutation,
    reorderMutation,
    includeHidden,
    setIncludeHidden,
  };
};

export const useBanner = (id: string) =>
  useQuery({
    queryKey: ["banner", id],
    queryFn: () => getBanner(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
