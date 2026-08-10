import { apiClient, unwrapNestResponse } from '@/lib/api-client'
import type { Doctor, DoctorFilters, HealthPackage, HomepageData, NavigationData } from '../types/directory.types'

const cleanParams = (params: Record<string, unknown>) => Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined))

export const directoryService = {
  async navigation(): Promise<NavigationData> {
    const { data } = await apiClient.get('/public/navigation')
    return unwrapNestResponse<NavigationData>(data)
  },
  async homepage(branchId?: string): Promise<HomepageData> {
    const { data } = await apiClient.get('/public/homepage', { params: cleanParams({ branchId }) })
    return unwrapNestResponse<HomepageData>(data)
  },
  async doctors(filters: DoctorFilters = {}): Promise<Doctor[]> {
    const { data } = await apiClient.get('/doctors', { params: cleanParams(filters) })
    return unwrapNestResponse<Doctor[]>(data)
  },
  async healthPackages(branchId?: string): Promise<HealthPackage[]> {
    const { data } = await apiClient.get('/public/health-packages', { params: cleanParams({ branchId }) })
    return unwrapNestResponse<HealthPackage[]>(data)
  },
}
