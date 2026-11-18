import { useQuery } from '@tanstack/react-query'
import { directoryService } from '../services/directory.service'
import type { DoctorFilters, PackageFilterParams } from '../models/directory.model'

export const directoryKeys = {
  navigation: ['public-directory', 'navigation'] as const,
  homepage: (branchId: string) => ['public-directory', 'homepage', branchId || 'default'] as const,
  doctors: (filters: DoctorFilters) => ['public-directory', 'doctors', filters] as const,
  packages: (branchId: string) => ['public-directory', 'health-packages', branchId || 'all'] as const,
  packagesPaginated: (params: PackageFilterParams) => ['public-directory', 'packages-paginated', params] as const,
  packageDetail: (identifier: string) => ['public-directory', 'package-detail', identifier] as const,
  specialties: (branchId?: string) => ['public-directory', 'specialties', branchId || 'all'] as const,
}

const publicQueryOptions = { staleTime: 5 * 60_000, retry: 1 }
export const useNavigationQuery = () => useQuery({ queryKey: directoryKeys.navigation, queryFn: directoryService.navigation, ...publicQueryOptions })
export const useHomepageQuery = (branchId: string) => useQuery({ queryKey: directoryKeys.homepage(branchId), queryFn: () => directoryService.homepage(branchId || undefined), ...publicQueryOptions })
export const usePackagesPaginatedQuery = (params: PackageFilterParams) =>
  useQuery({
    queryKey: directoryKeys.packagesPaginated(params),
    queryFn: () => directoryService.packages(params),
    ...publicQueryOptions,
  })
export const useServicePackageDetailQuery = (identifier: string) =>
  useQuery({
    queryKey: directoryKeys.packageDetail(identifier),
    queryFn: () => directoryService.servicePackageDetail(identifier),
    enabled: Boolean(identifier),
    ...publicQueryOptions,
  })
export const useDoctorsQuery = (filters: DoctorFilters) => useQuery({ queryKey: directoryKeys.doctors(filters), queryFn: () => directoryService.doctors(filters), ...publicQueryOptions })
export const useHealthPackagesQuery = (branchId: string) => useQuery({ queryKey: directoryKeys.packages(branchId), queryFn: () => directoryService.healthPackages(branchId || undefined), ...publicQueryOptions })
export const useSpecialtiesQuery = (branchId?: string) => useQuery({ queryKey: directoryKeys.specialties(branchId), queryFn: () => directoryService.specialties(branchId), ...publicQueryOptions })
