import { apiClient, unwrapNestResponse } from '@/lib/api-client';
import { getOrGenerateGuestSessionId } from '@/common/utils/analyticsSession';
import type { SearchResponse } from '../models/search.model';

export const searchService = {
  async search(query: string, branchId?: string, signal?: AbortSignal, searchRequestId?: string): Promise<SearchResponse> {
    const { data } = await apiClient.get('/search', {
      params: { q: query, sessionId: getOrGenerateGuestSessionId() || undefined, searchRequestId, ...(branchId ? { branchId } : {}) },
      signal,
    });
    const result = unwrapNestResponse<SearchResponse>(data);
    const tracking = {
      query: result.query,
      searchId: result.searchId,
      behaviorRecorded: result.behaviorRecorded,
      partial: result.partial === true,
      packageCount: result.packages?.length ?? 0,
      packages: (result.packages || []).slice(0, 20).map(pkg => ({ id: pkg.id, name: pkg.name })),
    };
    if (result.behaviorRecorded === true) {
      console.info('[Behavior Tracking] SEARCH đã được backend ghi nhận', tracking);
    } else {
      console.warn('[Behavior Tracking] SEARCH chưa xác nhận ghi mới ở request này (có thể trùng request, kết quả chưa đầy đủ hoặc tracking chưa sẵn sàng)', tracking);
    }
    return result;
  },
};
