export type BookingPreferences = {
  date?: string | null;
  period?: 'MORNING' | 'AFTERNOON' | 'EVENING' | null;
  startTime?: string | null;
  branchId?: string | null;
};

export type Branch = {
  id: string;
  code: string;
  name: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
};

export type BookingBranch = Branch;

export type BookingMethodItem = {
  id: string;
  branchId?: string;
  bookingMethodId?: string;
  type: string;
  code: string;
  displayName: string;
  name?: string;
  description?: string;
  route?: string;
  sortOrder?: number;
  isEnabled?: boolean;
};

export type RoomSummary = {
  id: string;
  code: string;
  name: string;
  type?: string;
  floor?: string;
};

export type Doctor = {
  academicRank?: string | null;
  id: string;
  branchId: string;
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  bio: string;
  specialtyID: string;
  specialtyName: string;
  experienceYears: number | null;
  consultationFee: number;
  onlineConsultationFee?: number;
  avatarUrl: string;
};

export type BookingDoctor = Doctor;

export type TimeSlot = {
  period?: CalculatedSlot['period'];
  id: string;
  doctorSlotId?: string;
  receptionSlotId?: string;
  startTime: string;
  endTime: string;
  capacity: number;
  occupiedCount: number;
  remainingCapacity: number;
  isAvailable: boolean;
  room?: RoomSummary & { branch?: { id: string; name: string; address?: string } };
  doctor?: Doctor;
  availableDoctors?: Array<{
    id: string;
    slotId: string;
    displayName: string;
    fullName: string;
    academicRank?: string | null;
    avatarUrl?: string | null;
    experienceYears?: number | null;
    consultationFee: number;
    onlineConsultationFee?: number;
    roomName?: string | null;
    remainingSlots?: number;
  }>;
};

export type Availability = {
  doctorId: string;
  date: string;
  slots: TimeSlot[];
  hasSchedule: boolean;
};

export type SpecialtyService = {
  id: string;
  code: string;
  slug?: string | null;
  name: string;
  description?: string | null;
  price: number;
  durationMin: number;
  branchId: string;
  specialtyId: number;
  bookingMethod?: { id: string; code: string; name: string };
};

export type BookingPayload = {
  bookingMethodCode: string;
  patientProfileId: string;
  scheduleSlotId?: string;
  receptionSlotId?: string;
  servicePackageId?: string;
  note?: string;
  voucherCode?: string;
};

export type BatchBookingItem = {
  patientProfileId: string;
  bookingMethodCode: string;
  scheduleSlotId?: string;
  receptionSlotId?: string;
  servicePackageId?: string;
  symptomsDescription?: string;
  bookedViaAi?: boolean;
};

export type BatchBookingPayload = {
  items: BatchBookingItem[];
  groupType?: 'SINGLE' | 'FAMILY';
  note?: string;
  voucherCode?: string;
};

export type BatchBookingResult = {
  bookingOrderId: string;
  orderCode: string;
  invoiceId: string;
  paymentId: string;
  subtotal?: number;
  serviceFee?: number;
  discountAmount?: number;
  totalAmount: number;
  groupType: string;
  holdStartedAt: string;
  holdExpiresAt: string;
  appointments: Array<{ appointmentId: string; patientProfileId: string; status: string }>;
};

export type BookingResult = {
  appointmentId: string;
  bookingOrderId: string;
  orderCode: string;
  groupType: 'SINGLE';
  invoiceId: string;
  paymentId: string;
  status: 'HOLD';
  holdStartedAt: string;
  holdExpiresAt: string;
  subtotal?: number;
  serviceFee?: number;
  discountAmount?: number;
  totalAmount?: number;
};

export type VoucherItem = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number | null;
  endDate: string;
};

export type ValidateVoucherResult = {
  valid: boolean;
  discountAmount: number;
  voucher: {
    id: string;
    code: string;
    name: string;
    description: string | null;
    discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
    discountValue: number;
    maxDiscount: number | null;
    minOrderValue: number | null;
  };
  message: string;
};

export type PayosPaymentResult = {
  orderCode: number;
  amount?: number;
  description?: string;
  accountNumber?: string;
  accountName?: string;
  bin?: string;
  checkoutUrl: string;
  qrCode: string;
  paymentLinkId: string;
};

export type PaymentMethodType = 'PAYOS' | 'COUNTER';

export type PaymentStatusResult = {
  appointmentId: string;
  bookingOrderId?: string | null;
  status: string;
  holdExpiresAt: string | null;
  paymentStatus: string | null;
  hasQr: boolean;
  bookingCode?: string | null;
  queueNumber?: number | null;
  estimatedQueueNumber?: number;
  room?: RoomSummary | null;
  branch?: { id?: string; name?: string; address?: string } | null;
  totalAmount?: number | null;
  appointments?: Array<{
    appointmentId: string;
    bookingCode: string;
    status: string;
    queueNumber?: number | null;
    patient?: { id: string; fullName: string };
    hasQr?: boolean;
  }>;
};

export type CheckInPass = {
  bookingMethod?: { code: string; name?: string } | null;
  appointmentId: string;
  bookingCode: string;
  qrPayload: string;
  expiresAt: string;
  status: string;
  queueNumber: number | null;
  estimatedQueueNumber: number | null;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  room: RoomSummary | null;
  branch: { id: string; name: string; address?: string };
  doctor: { id: string; fullName: string; academicRank?: string | null } | null;
  specialty?: string | null;
  healthPackage?: { id: string; name: string } | null;
  patient: {
    id: string;
    fullName: string;
    gender?: string | null;
    dateOfBirth?: string | null;
    nationalId?: string | null;
    phoneNumber?: string | null;
  };
  totalAmount?: number;
  paymentStatus?: string | null;
};

export type AppointmentQueueStatus = {
  appointmentId: string;
  bookingCode: string | null;
  status: string;
  queueNumber: number | null;
  checkedInAt: string | null;
  isLateCheckIn: boolean;
  appointmentDate: string | null;
  startTime: string | null;
  endTime: string | null;
  doctor: { id: string; fullName: string; academicRank?: string | null } | null;
  room: { code?: string; name?: string } | null;
  branch: { id: number; name: string } | null;
  isHealthPackage: boolean;
  totalWaiting: number;
  aheadCount: number | null;
  currentQueueNumber: number | null;
  queue: Array<{
    position: number;
    queueNumber: number | null;
    isMe: boolean;
    isLateCheckIn: boolean;
    startTime: string | null;
  }>;
};

export type ClinicalOrderPass = {
  medicalVisitId: string;
  appointmentId: string;
  qrPayload: string;
  qrImageDataUrl: string;
  orders: Array<{
    id: string;
    serviceName: string;
    category: 'LAB_TEST' | 'IMAGING' | 'PROCEDURE';
    status: 'ORDERED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    room: RoomSummary | null;
    queueDate: string | null;
    queueNumber: number | null;
    receivedAt: string | null;
    completedAt: string | null;
    result: Record<string, any> | null;
  }>;
};

export type MyAppointment = {
  id: string;
  bookingCode: string | null;
  status: string;
  queueNumber?: number | null;
  holdExpiresAt: string | null;
  createdAt: string;
  bookingOrderId?: string | null;
  orderCode?: string | null;
  groupType?: string | null;
  appointmentDate: string | null;
  startTime: string | null;
  endTime: string | null;
  scheduleSlotId?: string | null;
  servicePackageId?: string | null;
  branchId?: string | null;
  doctorId?: string | null;
  rescheduleCount?: number;
  patient: { id: string; fullName: string };
  doctor: { id: string; fullName: string } | null;
  specialty?: string | null;
  service: { id: string; name: string } | null;
  healthPackage: { id: string; name: string } | null;
  branch: { id: string; name: string; address?: string } | null;
  room: RoomSummary | null;
  totalAmount: number;
  invoiceStatus: string | null;
  paymentStatus: string | null;
  isTelehealth?: boolean;
  bookingMethod?: { code: string; name: string } | null;
};

export type PatientProfile = import('./profile-health.model').ProfileHealthInfo & {
  id: string;
  patientCode?: string;
  fullName: string;
  dateOfBirth: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  phoneNumber?: string;
  nationalId?: string;
  healthInsuranceNumber?: string;
  provinceCode?: string;
  provinceName?: string;
  wardCode?: string;
  wardName?: string;
  streetAddress?: string;
  address?: string;
  ethnicity?: string;
  nationality?: string;
  occupation?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianRelationship?: string;
  medicalHistory?: string | null;
  allergies?: string | null;
  bloodGroup?: string | null;
  height?: number | null;
  weight?: number | null;
  relationshipToAccount: string;
  isMainProfile: boolean;
};

export type CreatePatientProfilePayload = import('./profile-health.model').ProfileHealthInfo & {
  fullName: string;
  dateOfBirth: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  phoneNumber?: string;
  nationalId?: string;
  healthInsuranceNumber?: string;
  provinceCode?: string;
  provinceName?: string;
  wardCode?: string;
  wardName?: string;
  streetAddress?: string;
  address?: string;
  ethnicity?: string;
  nationality?: string;
  occupation?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianRelationship?: string;
  medicalHistory?: string | null;
  allergies?: string | null;
  bloodGroup?: string | null;
  height?: number | null;
  weight?: number | null;
  relationshipToAccount: string;
  isMainProfile?: boolean;
};

export type RescheduleResult = {
  success: boolean;
  message: string;
  appointmentId: string;
  bookingCode?: string | null;
  newDate: string;
  newTime: string;
  newQueueNumber?: number | null;
  rescheduleCount: number;
};

export type BookingInitResponse = {
  flow: string;
  bookingMethodCode: 'SPECIALTY_EXAM' | 'CONSULTATION' | 'ONLINE_CONSULTATION' | 'HEALTH_PACKAGE' | 'AFTER_HOURS';
  branches: Array<{
    id: string;
    code: string;
    slug: string | null;
    name: string;
    address: string | null;
    phoneNumber: string | null;
    imageUrl: string | null;
    latitude: number | null;
    longitude: number | null;
  }>;
  selectedBranch: any;
  bookingMethods: Array<{
    id: string;
    code: string;
    name: string;
    description: string | null;
    route: string | null;
  }>;
  doctors?: any[];
  specialties?: any[];
  services?: any[];
  healthPackages?: any[];
};

export type CalculatedSlotDoctor = {
  slotId: string;
  doctorId: string;
  doctorName: string;
  academicRank?: string | null;
  avatarUrl?: string | null;
  experienceYears?: number | null;
  consultationFee: number;
  onlineConsultationFee?: number;
  roomId?: string | null;
  roomName?: string | null;
  remainingSlots: number;
};

export type CalculatedSlot = {
  startTime: string;
  endTime: string;
  label: string;
  period: 'MORNING' | 'AFTERNOON' | 'EVENING';
  totalCapacity: number;
  occupiedCount: number;
  remainingSlots: number;
  isFull: boolean;
  representativeSlotId: string;
  receptionSlotId?: string;
  doctors: CalculatedSlotDoctor[];
};

export type BookingSlotsResponse = {
  date: string | null;
  availableDates: string[]
  totalAvailableSlots: number;
  summary: {
    morning: number;
    afternoon: number;
    evening: number;
  };
  slots: CalculatedSlot[];
};
