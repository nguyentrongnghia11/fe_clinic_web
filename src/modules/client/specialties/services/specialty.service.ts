import { apiClient, unwrapNestResponse, cleanParams } from "@/lib/api-client";
import type { Specialty } from "../models/specialty.model";
import type { Doctor } from "@/modules/client/doctors/models/doctor.model";

export const specialtyService = {
  async getSpecialties(branchId?: string): Promise<Specialty[]> {
    const { data } = await apiClient.get("/specialties", { params: cleanParams({ branchId }) });
    return unwrapNestResponse<Specialty[]>(data);
  },

  async getSpecialtyById(id: number | string): Promise<Specialty> {
    const { data } = await apiClient.get(`/specialties/${id}`);
    return unwrapNestResponse<Specialty>(data);
  },

  async getSpecialtyServices(id: number | string, branchId?: string): Promise<any[]> {
    const { data } = await apiClient.get(`/specialties/${id}/services`, { params: cleanParams({ branchId }) });
    return unwrapNestResponse<any[]>(data);
  },

  async getSpecialtyDoctors(id: number | string, branchId?: string): Promise<Doctor[]> {
    const { data } = await apiClient.get(`/specialties/${id}/doctors`, { params: cleanParams({ branchId }) });
    return unwrapNestResponse<Doctor[]>(data);
  },
};

export default specialtyService;
