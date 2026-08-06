import api from "@/config/api";

export type ContactStatus = "pending" | "responded";

export type ContactRow = {
  id?: string;
  _id?: string;
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
  adminReply?: string;
  replyAt?: string;
  status: ContactStatus;
  createdAt?: string;
};

export type AdminListContactsParams = {
  status?: ContactStatus;
  q?: string;
  page?: number;
  limit?: number;
};

export type AdminListContactsResponse<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export const AdminContactsService = {
  async list(
    params: AdminListContactsParams,
  ): Promise<AdminListContactsResponse<ContactRow>> {
    const res = await api.get("/contacts/admin", { params });
    return res.data;
  },

  async reply(id: string, reply: string): Promise<ContactRow> {
    const res = await api.patch(`/contacts/admin/${id}/reply`, {
      adminReply: reply,
    });
    return res.data;
  },
};
