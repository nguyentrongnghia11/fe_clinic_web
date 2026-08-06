import { CreateBannerDto, UpdateBannerDto } from "../models/banner.model";

const BASE_API = process.env.NEXT_PUBLIC_API_URL!;
const BANNER_API = `${BASE_API}/bannerapi`;

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || "Lỗi từ máy chủ");
  }
  return response.json();
};

const fetchOptions = (method: string, data?: unknown): RequestInit => ({
  method,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
  body: data ? JSON.stringify(data) : undefined,
});

export const BannerService = {
  getAll: async (includeHidden = false): Promise<any[]> => {
    const response = await fetch(`${BANNER_API}?includeHidden=${includeHidden}`);
    return handleResponse(response);
  },

  getOne: async (id: string): Promise<any> => {
    const response = await fetch(`${BANNER_API}/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    return handleResponse(response);
  },

  create: async (dto: CreateBannerDto): Promise<any> => {
    const response = await fetch(BANNER_API, fetchOptions("POST", dto));
    return handleResponse(response);
  },

  update: async (id: string, dto: UpdateBannerDto): Promise<any> => {
    const response = await fetch(`${BANNER_API}/${id}`, fetchOptions("PUT", dto));
    return handleResponse(response);
  },

  delete: async (id: string): Promise<void> => {
    const response = await fetch(`${BANNER_API}/${id}`, fetchOptions("DELETE"));
    return handleResponse(response);
  },

  reorder: async (items: { id: string; sortOrder: number }[]): Promise<any> => {
    const response = await fetch(`${BANNER_API}/reorder`, fetchOptions("PUT", items));
    return handleResponse(response);
  },
};

export const getBanners = BannerService.getAll;
export const getBanner = BannerService.getOne;
export const createBanner = BannerService.create;
export const updateBanner = BannerService.update;
export const deleteBanner = BannerService.delete;
export const reorderBanners = BannerService.reorder;
