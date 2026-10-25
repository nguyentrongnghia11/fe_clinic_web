import { apiClient, unwrapNestResponse } from "@/lib/api-client";
import type {
  SubmitContactPayload,
  ContactNotification,
  ContactNotificationsResponse,
} from "../models/contact.model";

export type { SubmitContactPayload, ContactNotification, ContactNotificationsResponse };

export const ContactService = {
  /**
   * Gửi biểu mẫu liên hệ hoặc yêu cầu tư vấn y tế
   */
  async submit(payload: SubmitContactPayload): Promise<any> {
    const cleanedPayload = {
      ...payload,
      phone: payload.phone.replace(/\D/g, ""),
    };
    const res = await apiClient.post("/contacts", cleanedPayload);
    return unwrapNestResponse(res.data);
  },

  /**
   * Lấy danh sách phản hồi từ admin cho số điện thoại / người dùng hiện tại
   */
  async getMyNotifications(): Promise<ContactNotificationsResponse> {
    const res = await apiClient.get("/contacts/my-notifications");
    return unwrapNestResponse<ContactNotificationsResponse>(res.data);
  },
};

export default ContactService;
