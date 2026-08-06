import api from "@/config/api";

export type ApplicantStatus = "pending" | "accepted" | "rejected";

export type AdminListApplicantsParams = {
  status?: ApplicantStatus;
  q?: string;
  page?: number;
  limit?: number;
};

export type AdminListApplicantsResponse<T> = {
  items: T[];

  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ApplicantRow = {
  id?: string;
  _id?: string;
  fullName: string;
  email: string;
  phone: string;
  status: ApplicantStatus;
  source?: string;
  position?: string;
  propertySlug?: string;
  note?: string;
  cvUrl?: string;
  createdAt?: string;
};

export type UpdateApplicantStatusPayload = {
  status: ApplicantStatus;
};

export const AdminApplicantsService = {
  async list(
    params: AdminListApplicantsParams,
  ): Promise<AdminListApplicantsResponse<ApplicantRow>> {
    // backend: GET /applicants/admin
    const res = await api.get("/applicants/admin", { params });
    return res.data;
  },

  async updateStatus(
    id: string,
    payload: UpdateApplicantStatusPayload,
  ): Promise<ApplicantRow> {
    // backend: PATCH /applicants/admin/:id/status
    const res = await api.patch(`/applicants/admin/${id}/status`, payload);
    return res.data;
  },

  async sendEmail(id: string): Promise<ApplicantRow> {
    // backend: POST /applicants/admin/:id/send-email
    const res = await api.post(`/applicants/admin/${id}/send-email`);
    return res.data;
  },
};
