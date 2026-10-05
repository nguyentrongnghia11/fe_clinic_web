import { apiClient, unwrapNestResponse } from '@/lib/api-client'
import type {
  Doctor,
  DoctorFilters,
  HealthPackage,
  HomepageData,
  NavigationData,
  PackageFilterParams,
  PaginatedPackagesResponse,
  Specialty,
} from '../types/directory.types'

const cleanParams = (params: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) =>
        value !== '' &&
        value !== null &&
        value !== undefined &&
        (typeof value !== 'number' || !Number.isNaN(value)),
    ),
  )

export const directoryService = {
  async navigation(): Promise<NavigationData> {
    try {
      const { data } = await apiClient.get('/public/navigation')
      return unwrapNestResponse<NavigationData>(data)
    } catch {
      const [branchesRes, specialtiesRes] = await Promise.all([
        apiClient.get('/branches').catch(() => ({ data: [] })),
        apiClient.get('/specialties').catch(() => ({ data: [] })),
      ])
      const branches = unwrapNestResponse<any[]>(branchesRes.data) || []
      const specialties = unwrapNestResponse<Specialty[]>(specialtiesRes.data) || []
      return { departments: [], specialties, branches }
    }
  },
  async homepage(branchId?: string): Promise<HomepageData> {
    try {
      const { data } = await apiClient.get('/public/homepage', { params: cleanParams({ branchId }) })
      return unwrapNestResponse<HomepageData>(data)
    } catch {
      const [branchesRes, specialtiesRes, healthPackagesRes] = await Promise.all([
        apiClient.get('/branches').catch(() => ({ data: [] })),
        apiClient.get('/specialties', { params: cleanParams({ branchId }) }).catch(() => ({ data: [] })),
        apiClient.get('/public/health-packages', { params: cleanParams({ branchId }) }).catch(() => ({ data: [] })),
      ])
      const branches = unwrapNestResponse<any[]>(branchesRes.data) || []
      const specialties = unwrapNestResponse<Specialty[]>(specialtiesRes.data) || []
      const healthPackages = unwrapNestResponse<HealthPackage[]>(healthPackagesRes.data) || []
      const selectedBranch = branches.find((b: any) => b.id === branchId) || branches[0] || null
      return {
        departments: [],
        specialties,
        branches,
        selectedBranch,
        featuredDoctors: [],
        specialtyPackages: [],
        healthPackages,
        bookingMethods: [],
        stats: {
          doctorCount: 0,
          branchCount: branches.length,
          specialtyCount: specialties.length,
          reviewCount: 0,
          averageRating: 5.0,
        },
      }
    }
  },
  async packages(params: PackageFilterParams = {}): Promise<PaginatedPackagesResponse> {
    const { data } = await apiClient.get('/public/packages', { params: cleanParams(params) })
    return unwrapNestResponse<PaginatedPackagesResponse>(data)
  },
  async doctors(filters: DoctorFilters = {}): Promise<Doctor[]> {
    const { data } = await apiClient.get('/doctors', { params: cleanParams(filters) })
    return unwrapNestResponse<Doctor[]>(data)
  },
  async healthPackages(branchId?: string): Promise<HealthPackage[]> {
    const { data } = await apiClient.get('/public/health-packages', { params: cleanParams({ branchId }) })
    return unwrapNestResponse<HealthPackage[]>(data)
  },
  async specialties(branchId?: string): Promise<Specialty[]> {
    const { data } = await apiClient.get('/specialties', { params: cleanParams({ branchId }) })
    return unwrapNestResponse<Specialty[]>(data)
  },
  async specialtyDetails(id: number | string): Promise<Specialty> {
    const { data } = await apiClient.get(`/specialties/${id}`)
    return unwrapNestResponse<Specialty>(data)
  },
  async specialtyServices(id: number | string, branchId?: string): Promise<any[]> {
    const { data } = await apiClient.get(`/specialties/${id}/services`, { params: cleanParams({ branchId }) })
    return unwrapNestResponse<any[]>(data)
  },
  async specialtyDoctors(id: number | string, branchId?: string): Promise<Doctor[]> {
    const { data } = await apiClient.get(`/specialties/${id}/doctors`, { params: cleanParams({ branchId }) })
    return unwrapNestResponse<Doctor[]>(data)
  },
  async servicePackageDetail(identifier: string): Promise<any> {
    const { data } = await apiClient.get(`/services/${encodeURIComponent(identifier)}`)
    return unwrapNestResponse<any>(data)
  },
}
