export type Branch = {
  id: string
  code: string
  slug?: string | null
  name: string
  address: string | null
  province?: string | null
  district?: string | null
  ward?: string | null
  latitude?: number | null
  longitude?: number | null
  phoneNumber: string | null
  email?: string | null
  imageUrl?: string | null
  description?: string | null
  operatingHours?: string | null
  openTime?: string | null
  closeTime?: string | null
  timezone?: string | null
  isActive?: boolean
}

export type Specialty = {
  id: number
  name: string
  slug?: string | null
  description?: string | null
  iconUrl?: string | null
  doctorCount?: number
  serviceCount?: number
  specialties?: Specialty[]
  branches?: Array<{ branchId: string; branch?: Branch }>
}

export type Department = Specialty & { specialties: Specialty[] }

export type Doctor = {
  id: string
  fullName: string
  academicRank?: string | null
  experienceYears: number
  biography?: string | null
  consultationFee: number | string
  onlineConsultationFee?: number | string
  avatarUrl?: string | null
  ratingAverage: number
  ratingCount: number
  isFeatured: boolean
  department?: { id: number; name: string } | null
  specialties: Array<{ isPrimary: boolean; specialty: Specialty }>
  branchAssignments: Array<{ isPrimary: boolean; branch: Branch }>
}

export type BookingMethod = {
  id: string
  branchId: string
  bookingMethodId: string
  type: string
  code: string
  displayName: string
  description?: string | null
  route?: string | null
  sortOrder: number
}

export type HealthPackage = {
  id: string
  branchId: string
  branchSlug?: string | null
  code: string
  slug?: string | null
  name: string
  description?: string | null
  price: number | string
  bookingMethod?: { id: string; code: string; name: string } | null
  sessionType?: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'OFFICE_HOURS' | 'ALL_DAY' | null
  activeDaysOfWeek?: number[] | null
  items: Array<{
    quantity: number
    medicalService: { id: string; code: string; name: string; category: string }
  }>
  schedules: Array<{
    id: string
    examDate: string
    room: { id: string; code: string; name: string }
    slots: Array<{
      id: string
      startTime: string
      endTime: string
      capacity: number
      occupiedCount: number
    }>
  }>
}

export type HealthPackageSchedule = HealthPackage["schedules"][number]
export type HealthPackageSlot = HealthPackageSchedule["slots"][number]

export type SpecialtyPackage = {
  id: string
  branchId: string
  branchSlug?: string | null
  specialtyId: number
  code: string
  slug?: string | null
  name: string
  description?: string | null
  price: number | string
  durationMin: number
  sessionType?: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'OFFICE_HOURS' | 'ALL_DAY' | null
  activeDaysOfWeek?: number[] | null
  specialty: Specialty
}

export type NavigationData = {
  departments: Department[]
  specialties: Specialty[]
  branches: Branch[]
}

export type HomepageData = NavigationData & {
  selectedBranch: Branch | null
  featuredDoctors: Doctor[]
  specialtyPackages: SpecialtyPackage[]
  healthPackages: HealthPackage[]
  bookingMethods: BookingMethod[]
  stats: {
    doctorCount: number
    branchCount: number
    specialtyCount: number
    reviewCount: number
    averageRating: number
  }
}

export type DoctorFilters = {
  branchId?: string
  departmentId?: number | null
  specialtyId?: number | null
  q?: string
}

export type PackageFilterParams = {
  page?: number
  limit?: number
  branchId?: string
  specialtyId?: number | null
  search?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: string
  type?: 'all' | 'health-package' | 'specialty'
}

export type PaginatedPackagesResponse = {
  data: any[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}
