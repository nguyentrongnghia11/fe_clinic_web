import type { Branch } from "@/modules/client/directory/models/directory.model";

export interface SpecialtyBranchAssignment {
  branchId: string;
  branch?: Branch;
}

export interface Specialty {
  id: number;
  name: string;
  slug?: string | null;
  description?: string | null;
  iconUrl?: string | null;
  doctorCount?: number;
  serviceCount?: number;
  specialties?: Specialty[];
  branches?: SpecialtyBranchAssignment[];
}

export type Department = Specialty & { specialties: Specialty[] };
