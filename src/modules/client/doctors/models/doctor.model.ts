import type { Branch, Specialty } from "@/modules/client/directory/models/directory.model";

export interface DoctorSpecialtyAssignment {
  isPrimary: boolean;
  specialty: Specialty;
}

export interface DoctorBranchAssignment {
  isPrimary: boolean;
  branch: Branch;
}

export interface Doctor {
  id: string;
  fullName: string;
  academicRank?: string | null;
  experienceYears: number;
  biography?: string | null;
  consultationFee: number | string;
  onlineConsultationFee?: number | string;
  isOnlineConsultationEnabled?: boolean;
  avatarUrl?: string | null;
  ratingAverage: number;
  ratingCount: number;
  isFeatured: boolean;
  department?: { id: number; name: string } | null;
  specialties: DoctorSpecialtyAssignment[];
  branchAssignments: DoctorBranchAssignment[];
}

export interface DoctorFilters {
  branchId?: string;
  specialtyId?: number | null;
  departmentId?: number | null;
  q?: string;
  experienceYears?: number;
  isFeatured?: boolean;
  [key: string]: any;
}
