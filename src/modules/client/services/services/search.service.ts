import { apiClient, unwrapNestResponse } from '@/lib/api-client';
import { getOrGenerateGuestSessionId } from '@/common/utils/analyticsSession';
import type { SearchResponse } from '../models/search.model';

export const searchService = {
  async search(query: string, branchId?: string, signal?: AbortSignal): Promise<SearchResponse> {
    const { data } = await apiClient.get('/search', {
      params: { q: query, sessionId: getOrGenerateGuestSessionId() || undefined, ...(branchId ? { branchId } : {}) },
      signal,
    });
    return unwrapNestResponse<SearchResponse>(data);
  },
};
