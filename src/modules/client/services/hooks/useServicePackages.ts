import { useQuery } from "@tanstack/react-query";
import { servicePackageService } from "../services/servicePackage.service";
import type { PackageFilterParams } from "../models/servicePackage.model";

export const packageKeys = {
  all: ["packages"] as const,
  paginated: (params: PackageFilterParams) => ["packages", "paginated", params] as const,
  healthPackages: (branchId?: string) => ["packages", "health", branchId || "all"] as const,
  detail: (identifier: string) => ["packages", "detail", identifier] as const,
};

const queryOptions = { staleTime: 5 * 60_000, retry: 1 };

export const usePackagesPaginated = (params: PackageFilterParams) =>
  useQuery({
    queryKey: packageKeys.paginated(params),
    queryFn: () => servicePackageService.getPackages(params),
    ...queryOptions,
  });

export const useHealthPackages = (branchId?: string) =>
  useQuery({
    queryKey: packageKeys.healthPackages(branchId),
    queryFn: () => servicePackageService.getHealthPackages(branchId),
    ...queryOptions,
  });

export const useServicePackageDetail = (identifier: string) =>
  useQuery({
    queryKey: packageKeys.detail(identifier),
    queryFn: () => servicePackageService.getServicePackageDetail(identifier),
    enabled: Boolean(identifier),
    ...queryOptions,
  });

export {
  usePackagesPaginated as usePackagesPaginatedQuery,
  useHealthPackages as useHealthPackagesQuery,
  useServicePackageDetail as useServicePackageDetailQuery,
};
