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
