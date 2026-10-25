export interface SubmitContactPayload {
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
}

export interface ContactNotification {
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
}

export interface ContactNotificationsResponse {
  total: number;
  data: ContactNotification[];
}

export interface ClinicBranchContact {
  name: string;
  address: string;
  mapQuery?: string;
  mapsUrl?: string;
  embedUrl?: string;
}
