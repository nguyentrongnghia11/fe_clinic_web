import { apiClient, unwrapNestResponse } from "@/lib/api-client";
import type { Branch } from "../models/clinic.model";
export type { Branch };

export const clinicService = {
  async getBranches(): Promise<Branch[]> {
    try {
      const { data } = await apiClient.get("/branches");
      return unwrapNestResponse<Branch[]>(data) || [];
    } catch {
      return [];
    }
  },

  async getBranchById(id: string): Promise<Branch | null> {
    try {
      const { data } = await apiClient.get(`/branches/${id}`);
      return unwrapNestResponse<Branch>(data);
    } catch {
      return null;
    }
  },
};

export default clinicService;
