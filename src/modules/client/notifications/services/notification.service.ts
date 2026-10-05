import api from '@/common/utils/api';
import { unwrapNestResponse } from '@/lib/api-client';

export type NotificationType =
  | 'APPOINTMENT_REMINDER'
  | 'BOOKING_CONFIRMED'
  | 'STATUS_CHANGED'
  | 'MEDICAL_RESULT'
  | 'CONTACT_REPLY'
  | 'SYSTEM';

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  content: string;
  type: NotificationType;
  data?: {
    appointmentId?: string;
    bookingCode?: string;
    hoursAhead?: number;
    startTime?: string;
    appointmentDate?: string;
    branchName?: string;
    doctorName?: string;
    serviceName?: string;
    recordId?: string;
    [key: string]: any;
  } | null;
  isRead: boolean;
  createdAt: string;
}

export interface GetNotificationsResponse {
  items: AppNotification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unreadCount: number;
}

export class NotificationService {
  static async getNotifications(params?: {
    page?: number;
    limit?: number;
    type?: NotificationType;
    isRead?: boolean;
  }): Promise<GetNotificationsResponse> {
    const response = await api.get('/notifications', { params });
    return unwrapNestResponse<GetNotificationsResponse>(response.data);
  }

  static async getUnreadCount(): Promise<{ unreadCount: number }> {
    const response = await api.get('/notifications/unread-count');
    return unwrapNestResponse<{ unreadCount: number }>(response.data);
  }

  static async markAsRead(id: string): Promise<AppNotification> {
    const response = await api.patch(`/notifications/${id}/read`);
    return unwrapNestResponse<AppNotification>(response.data);
  }

  static async markAllAsRead(): Promise<{ success: boolean; message: string }> {
    const response = await api.patch('/notifications/read-all');
    return unwrapNestResponse<{ success: boolean; message: string }>(response.data);
  }
}
