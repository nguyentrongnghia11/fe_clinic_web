import type { Specialty } from "@/modules/client/specialties/models/specialty.model";

export interface HealthPackageSchedule {
  id: string;
  examDate: string;
  room: { id: string; code: string; name: string };
  slots: Array<{
    id: string;
    startTime: string;
    endTime: string;
    capacity: number;
    occupiedCount: number;
  }>;
}

export type HealthPackageSlot = HealthPackageSchedule["slots"][number];

export interface HealthPackage {
  id: string;
  branchId: string;
  branchSlug?: string | null;
  code: string;
  slug?: string | null;
  name: string;
  description?: string | null;
  price: number | string;
  sessionType?: "MORNING" | "AFTERNOON" | "EVENING" | "OFFICE_HOURS" | "ALL_DAY" | null;
  activeDaysOfWeek?: number[] | null;
  durationMin?: number;
  specialtyId?: number;
  specialty?: Specialty;
  items?: Array<{
    quantity: number;
    medicalService: { id: string; code: string; name: string; category: string };
  }>;
  schedules?: HealthPackageSchedule[];
  [key: string]: any;
}

export interface SpecialtyPackage {
  id: string;
  branchId: string;
  branchSlug?: string | null;
  specialtyId: number;
  code: string;
  slug?: string | null;
  name: string;
  description?: string | null;
  price: number | string;
  durationMin: number;
  sessionType?: "MORNING" | "AFTERNOON" | "EVENING" | "OFFICE_HOURS" | "ALL_DAY" | null;
  activeDaysOfWeek?: number[] | null;
  specialty: Specialty;
  [key: string]: any;
}

export interface PackageFilterParams {
  page?: number;
  limit?: number;
  branchId?: string;
  specialtyId?: number | null;
  search?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  type?: "all" | "health-package" | "specialty";
  [key: string]: any;
}

export interface PaginatedPackagesResponse {
  data: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
