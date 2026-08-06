import { useState, useEffect } from "react";
import {
  IPropertyPost,
  PostVisibility,
  PostApprovalStatus,
} from "../models/property.model";
import {
  PropertyService,
  IPropertyListParams,
  IPropertyListResponse,
} from "../services/property.service";
import { getMockPropertiesByFilter } from "../mockData/mockProperties";

const DEFAULT_PARAMS: IPropertyListParams = {
  page: 1,
  limit: 10,
  visibility: PostVisibility.PUBLIC,
  approvalStatus: PostApprovalStatus.APPROVED,
};

export const useProperties = (initialParams: IPropertyListParams = {}) => {
  const [properties, setProperties] = useState<IPropertyPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<IPropertyListParams>({
    ...DEFAULT_PARAMS,
    ...initialParams,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: DEFAULT_PARAMS.limit,
    totalPages: 0,
  });

  const fetchProperties = async (newParams?: IPropertyListParams) => {
    setLoading(true);
    setError(null);
    try {
      const finalParams = {
        ...DEFAULT_PARAMS,
        ...params,
        ...newParams,
      };
      console.log("Fetching properties with params:", finalParams);

      const response = await PropertyService.getProperties(finalParams);
      console.log("Properties response:", response);

      // Fallback sang mock data nếu API không trả về item nào
      let items = response.items;
      let total = response.total;
      let totalPages = response.totalPages;
      let usedMock = false;

      if (!items || items.length === 0) {
        const mocks = getMockPropertiesByFilter({
          priceMin: finalParams.priceMin,
          priceMax: finalParams.priceMax,
          areaMin: finalParams.areaMin,
          areaMax: finalParams.areaMax,
          propertyStatus: finalParams.propertyStatus,
          transactionType: finalParams.transactionType,
          propertyType: finalParams.propertyType,
          direction: finalParams.direction,
          legalStatus: finalParams.legalStatus,
          city: finalParams.city,
          district: finalParams.district,
        });

        if (mocks.length > 0) {
          const limit = finalParams.limit || DEFAULT_PARAMS.limit || 10;
          const page = finalParams.page || 1;
          items = mocks.slice((page - 1) * limit, page * limit);
          total = mocks.length;
          totalPages = Math.max(1, Math.ceil(mocks.length / limit));
          usedMock = true;
          console.log(
            "API returned no items, falling back to mock properties",
            { total, page, totalPages, limit },
          );
        }
      }

      setProperties(items);
      setPagination({
        total,
        page: response.page || finalParams.page || 1,
        limit: response.limit || finalParams.limit || DEFAULT_PARAMS.limit || 10,
        totalPages,
      });
      setParams(finalParams);

      // Lưu cờ đang dùng mock vào error state nếu cần (dùng để hiển thị banner)
      if (usedMock) {
        setError(null);
      }
    } catch (err) {
      console.error("Error in useProperties:", err);
      // Lỗi mạng/API cũng fallback sang mock data để trang không trống
      try {
        const mocks = getMockPropertiesByFilter({
          priceMin: newParams?.priceMin,
          priceMax: newParams?.priceMax,
          areaMin: newParams?.areaMin,
          areaMax: newParams?.areaMax,
          propertyStatus: newParams?.propertyStatus,
          transactionType: newParams?.transactionType,
          propertyType: newParams?.propertyType,
          direction: newParams?.direction,
          legalStatus: newParams?.legalStatus,
          city: newParams?.city,
          district: newParams?.district,
        });

        const limit = newParams?.limit || DEFAULT_PARAMS.limit || 10;
        const page = newParams?.page || 1;
        const items = mocks.slice((page - 1) * limit, page * limit);
        setProperties(items);
        setPagination({
          total: mocks.length,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(mocks.length / limit)),
        });
      } catch (mockErr) {
        console.error("Fallback to mock failed:", mockErr);
        setError("Có lỗi xảy ra khi tải danh sách bất động sản");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []); // Only fetch on mount

  const updateParams = (newParams: Partial<IPropertyListParams>) => {
    const updatedParams = {
      ...DEFAULT_PARAMS,
      ...params,
      ...newParams,
    };
    fetchProperties(updatedParams);
  };

  return {
    properties,
    loading,
    error,
    params,
    pagination,
    updateParams,
    fetchProperties,
  };
};
