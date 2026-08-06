import { useQuery } from "@tanstack/react-query";

const BASE_API = process.env.NEXT_PUBLIC_API_URL!;
const BANNER_API = `${BASE_API}/bannerapi`;

export interface Banner {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  link?: string;
  sortOrder: number;
  isActive: boolean;
}

export const useBannersPublic = () =>
  useQuery<Banner[]>({
    queryKey: ["banners-public"],
    queryFn: async () => {
      const res = await fetch(`${BANNER_API}`);
      if (!res.ok) throw new Error("Không thể tải banners");
      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });
