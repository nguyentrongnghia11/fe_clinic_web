import { apiClient, unwrapNestResponse } from '@/lib/api-client'

export type NavigationData = {
  departments: Array<{ id: number; name: string; specialties: Array<{ id: number; name: string }> }>
  branches: Array<{ id: string; code: string; name: string; address: string | null; phoneNumber: string | null }>
}

let navigationPromise: Promise<NavigationData> | null = null

export function getPublicNavigation(): Promise<NavigationData> {
  navigationPromise ??= apiClient
    .get('/public/navigation')
    .then(({ data }) => unwrapNestResponse<NavigationData>(data))
    .catch((error) => {
      navigationPromise = null
      throw error
    })
  return navigationPromise
}
