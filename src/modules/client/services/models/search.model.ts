export interface SearchPackageItem {
  id: string;
  code: string;
  name: string;
  price: number;
  durationMin?: number;
  specialtyName: string;
  /** Rank-fusion score; not a probability or cosine confidence. */
  similarityScore: number;
  description: string;
}

export interface SearchDoctorItem {
  id: string;
  fullName: string;
  academicRank: string;
  specialties: string[];
  experienceYears: number;
  avatarUrl?: string | null;
}

export interface SearchBranchItem {
  id: string;
  code: string;
  name: string;
  address: string;
  phoneNumber?: string;
}

export interface SearchResponse {
  searchId?: string;
  behaviorRecorded?: boolean;
  partial?: boolean;
  query: string;
  total: number;
  packages: SearchPackageItem[];
  doctors?: SearchDoctorItem[];
  branches?: SearchBranchItem[];
}
