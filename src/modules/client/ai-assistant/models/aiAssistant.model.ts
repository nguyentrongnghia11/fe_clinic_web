import type { BookingPreferences } from '../../booking/models/booking.model';

export interface DoctorCardRecommendation {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  title?: string;
  specialtyName: string;
  branchId: string;
  branchName: string;
  consultationFee: number;
  bookingMethodCode?: 'CONSULTATION' | 'ONLINE_CONSULTATION';
}

export interface PackageCardRecommendation {
  id: string;
  code: string;
  name: string;
  price: number;
  description?: string;
  branchId?: string;
  specialtyId?: number;
  bookingMethodCode?: string;
  branches?: Array<{ id: string; name: string; receptionHours: Array<{ days: number[]; startTime: string; endTime: string }> }>;
}

export interface AiAgentBookingProposal {
  id: string;
  expiresAt: string;
  bookingMethodCode: string;
  slotId: string;
  servicePackageId?: string;
  doctorId: string;
  doctorName: string;
  specialtyName: string;
  specialtyId?: string;
  packageName?: string;
  branchId: string;
  branchName: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
}

export const bookingMethodLabels: Record<string, string> = {
  CONSULTATION: 'Khám theo bác sĩ',
  ONLINE_CONSULTATION: 'Khám trực tuyến',
  SPECIALTY_EXAM: 'Khám chuyên khoa',
  AFTER_HOURS: 'Khám ngoài giờ',
};

export interface AiAgentChatResponse {
  sessionId: string;
  message: string;
  step: 'GREETING' | 'COLLECTING_INFO' | 'PROPOSED' | 'ERROR';
  proposal?: AiAgentBookingProposal | null;
  proposedPackages?: PackageCardRecommendation[];
  doctors?: DoctorCardRecommendation[];
  bookingPreferences?: BookingPreferences;
  showAppointments?: boolean;
  quickSuggestions?: string[];
  paymentStatus?: {
    appointmentId: string;
    bookingCode: string | null;
    appointmentStatus: string;
    status: string;
    label: string;
    invoiceTotal: number | null;
    paymentAmount: number | null;
    scope: 'APPOINTMENT' | 'BOOKING_ORDER';
    checkedAt: string;
    freshness: 'DATABASE' | 'GATEWAY_SYNCED' | 'GATEWAY_UNAVAILABLE';
  };
}
