import { useQuery } from "@tanstack/react-query";
import { specialtyService } from "../services/specialty.service";

export const specialtyKeys = {
  all: ["specialties"] as const,
  list: (branchId?: string) => ["specialties", "list", branchId || "all"] as const,
  detail: (id: number | string) => ["specialties", "detail", id] as const,
  services: (id: number | string, branchId?: string) => ["specialties", "services", id, branchId || "all"] as const,
  doctors: (id: number | string, branchId?: string) => ["specialties", "doctors", id, branchId || "all"] as const,
};

const queryOptions = { staleTime: 5 * 60_000, retry: 1 };

export const useSpecialties = (branchId?: string) =>
  useQuery({
    queryKey: specialtyKeys.list(branchId),
    queryFn: () => specialtyService.getSpecialties(branchId),
    ...queryOptions,
  });

export const useSpecialtyDetail = (id: number | string) =>
  useQuery({
    queryKey: specialtyKeys.detail(id),
    queryFn: () => specialtyService.getSpecialtyById(id),
    enabled: Boolean(id),
    ...queryOptions,
  });

export { useSpecialties as useSpecialtiesQuery };
