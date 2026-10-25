import { apiClient, unwrapNestResponse, cleanParams } from "@/lib/api-client";
import type { Doctor, DoctorFilters } from "../models/doctor.model";

export const doctorService = {
  async getDoctors(filters: DoctorFilters = {}): Promise<Doctor[]> {
    const { data } = await apiClient.get("/doctors", { params: cleanParams(filters) });
    return unwrapNestResponse<Doctor[]>(data);
  },

  async getDoctorById(id: string | number): Promise<Doctor> {
    const { data } = await apiClient.get(`/doctors/${id}`);
    return unwrapNestResponse<Doctor>(data);
  },
};

export default doctorService;
