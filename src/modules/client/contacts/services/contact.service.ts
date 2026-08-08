import { apiClient, unwrapNestResponse } from "@/lib/api-client";

export type SubmitContactPayload = {
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
};

export type ContactNotification = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
  adminReply: string;
  replyAt: string;
  status: string;
  createdAt: string;
};

export type ContactNotificationsResponse = {
  total: number;
  items: ContactNotification[];
};

export const ContactService = {
  /**
   * Gửi liên hệ tư vấn từ form contact
   * POST /contacts
   */
  async submit(payload: SubmitContactPayload) {
    const cleanedPayload = {
      ...payload,
      fullName: payload.fullName?.trim(),
      email: payload.email?.trim(),
      phone: payload.phone?.trim(),
      subject: payload.subject?.trim() || undefined,
      message: payload.message?.trim(),
    };
    const res = await apiClient.post("/contacts", cleanedPayload);
    return unwrapNestResponse(res.data);
  },

  /**
   * Lấy danh sách thông báo trả lời từ admin cho người dùng đã đăng nhập
   * GET /contacts/my-notifications
   */
  async getMyNotifications(): Promise<ContactNotificationsResponse> {
    const res = await apiClient.get("/contacts/my-notifications");
    return unwrapNestResponse<ContactNotificationsResponse>(res.data);
  },
};
