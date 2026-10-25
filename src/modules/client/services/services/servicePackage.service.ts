import { apiClient, unwrapNestResponse, cleanParams } from "@/lib/api-client";
import type {
  HealthPackage,
  PackageFilterParams,
  PaginatedPackagesResponse,
} from "../models/servicePackage.model";

export const servicePackageService = {
  async getPackages(params: PackageFilterParams = {}): Promise<PaginatedPackagesResponse> {
    const { data } = await apiClient.get("/public/packages", { params: cleanParams(params) });
    return unwrapNestResponse<PaginatedPackagesResponse>(data);
  },

  async getHealthPackages(branchId?: string): Promise<HealthPackage[]> {
    const { data } = await apiClient.get("/public/health-packages", { params: cleanParams({ branchId }) });
    return unwrapNestResponse<HealthPackage[]>(data);
  },

  async getServicePackageDetail(identifier: string): Promise<any> {
    const { data } = await apiClient.get(`/services/${encodeURIComponent(identifier)}`);
    return unwrapNestResponse<any>(data);
  },
};

export default servicePackageService;
