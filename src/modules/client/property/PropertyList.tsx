"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useProperties } from "./hooks/useProperties";
import PropertyCard from "./components/PropertyCard";
import {
  IPropertyPost,
  PropertyStatus,
  TransactionType,
  HouseDirection,
  LegalStatus,
  PropertyType,
} from "./models/property.model";
import { UserService } from "../users/services/user.service";
import { IUser } from "../users/models/user.model";
import { useRouter, useSearchParams } from "next/navigation";
import { Funnel, X, MagnifyingGlass } from "@phosphor-icons/react";

const getPageNumbers = (
  current: number,
  total: number,
): (number | "ellipsis")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set<number>([
    1,
    2,
    total - 1,
    total,
    current - 1,
    current,
    current + 1,
  ]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  sorted.forEach((page, idx) => {
    if (idx > 0 && page - sorted[idx - 1] > 1) {
      result.push("ellipsis");
    }
    result.push(page);
  });
  return result;
};

const PropertyList: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState({
    priceMin: searchParams.get("priceMin") || "",
    priceMax: searchParams.get("priceMax") || "",
    areaMin: searchParams.get("areaMin") || "",
    areaMax: searchParams.get("areaMax") || "",
    propertyStatus: searchParams.get("propertyStatus") || "",
    transactionType: searchParams.get("transactionType") || "",
    propertyType: searchParams.get("propertyType") || "",
    direction: searchParams.get("direction") || "",
    legalStatus: searchParams.get("legalStatus") || "",
    city: searchParams.get("city") || "",
    district: searchParams.get("district") || "",
  });

  const [showFilters, setShowFilters] = useState(true);

  const { properties, loading, error, pagination, updateParams } =
    useProperties({
      limit: 12,
      page: Number(searchParams.get("page")) || 1,
      priceMin: filters.priceMin ? Number(filters.priceMin) : undefined,
      priceMax: filters.priceMax ? Number(filters.priceMax) : undefined,
      areaMin: filters.areaMin ? Number(filters.areaMin) : undefined,
      areaMax: filters.areaMax ? Number(filters.areaMax) : undefined,
      propertyStatus: filters.propertyStatus || undefined,
      transactionType: filters.transactionType || undefined,
      propertyType: filters.propertyType || undefined,
      direction: filters.direction || undefined,
      legalStatus: filters.legalStatus || undefined,
      city: filters.city || undefined,
      district: filters.district || undefined,
    });
  const [userDataMap, setUserDataMap] = useState<Record<string, IUser>>({});
  const [isUsingMockData, setIsUsingMockData] = useState(false);

  const updateURL = (newFilters: typeof filters, page?: number): boolean => {
    const params = new URLSearchParams();

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value.toString());
      }
    });

    if (page && page > 1) {
      params.set("page", page.toString());
    }

    const queryString = params.toString();
    const newURL = queryString ? `?${queryString}` : "";
    const currentQueryString = searchParams.toString();

    if (queryString === currentQueryString) {
      return false;
    }

    router.push(newURL);
    return true;
  };

  useEffect(() => {
    const fetchUserData = async (userId: string) => {
      try {
        const userData = await UserService.getUserById(userId);
        if (userData && userData.id) {
          setUserDataMap((prev) => ({
            ...prev,
            [userId]: userData,
          }));
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    // Phát hiện mock data bằng cách check id/slug bắt đầu bằng "mock-"
    const usingMock = properties.some(
      (p) =>
        p.id?.toString().startsWith("mock-") ||
        p._id?.toString().startsWith("mock-") ||
        p.slug?.startsWith("mock-"),
    );
    setIsUsingMockData(usingMock);

    properties.forEach((property) => {
      const authorId =
        typeof property.author === "string"
          ? property.author
          : property.author?.id;
      if (authorId && !userDataMap[authorId]) {
        fetchUserData(authorId);
      }
    });
  }, [properties]);

  const isFirstRun = useRef(true);
  useEffect(() => {
    const newFilters = {
      priceMin: searchParams.get("priceMin") || "",
      priceMax: searchParams.get("priceMax") || "",
      areaMin: searchParams.get("areaMin") || "",
      areaMax: searchParams.get("areaMax") || "",
      propertyStatus: searchParams.get("propertyStatus") || "",
      transactionType: searchParams.get("transactionType") || "",
      propertyType: searchParams.get("propertyType") || "",
      direction: searchParams.get("direction") || "",
      legalStatus: searchParams.get("legalStatus") || "",
      city: searchParams.get("city") || "",
      district: searchParams.get("district") || "",
    };

    setFilters(newFilters);

    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    updateParams({
      page: Number(searchParams.get("page")) || 1,
      priceMin: newFilters.priceMin ? Number(newFilters.priceMin) : undefined,
      priceMax: newFilters.priceMax ? Number(newFilters.priceMax) : undefined,
      areaMin: newFilters.areaMin ? Number(newFilters.areaMin) : undefined,
      areaMax: newFilters.areaMax ? Number(newFilters.areaMax) : undefined,
      propertyStatus: newFilters.propertyStatus || undefined,
      transactionType: newFilters.transactionType || undefined,
      propertyType: newFilters.propertyType || undefined,
      direction: newFilters.direction || undefined,
      legalStatus: newFilters.legalStatus || undefined,
      city: newFilters.city || undefined,
      district: newFilters.district || undefined,
    });
  }, [searchParams]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
  };

  const handleApplyFilters = () => {
    const changed = updateURL(filters, 1);
    if (!changed) {
      updateParams({
        page: 1,
        priceMin: filters.priceMin ? Number(filters.priceMin) : undefined,
        priceMax: filters.priceMax ? Number(filters.priceMax) : undefined,
        areaMin: filters.areaMin ? Number(filters.areaMin) : undefined,
        areaMax: filters.areaMax ? Number(filters.areaMax) : undefined,
        propertyStatus: filters.propertyStatus || undefined,
        transactionType: filters.transactionType || undefined,
        propertyType: filters.propertyType || undefined,
        direction: filters.direction || undefined,
        legalStatus: filters.legalStatus || undefined,
        city: filters.city || undefined,
        district: filters.district || undefined,
      });
    }
  };

  const handlePageChange = (newPage: number) => {
    const changed = updateURL(filters, newPage);
    if (!changed) {
      updateParams({ page: newPage });
    }
  };

  const handleClearFilters = () => {
    const emptyFilters = {
      priceMin: "",
      priceMax: "",
      areaMin: "",
      areaMax: "",
      propertyStatus: "",
      transactionType: "",
      propertyType: "",
      direction: "",
      legalStatus: "",
      city: "",
      district: "",
    };
    setFilters(emptyFilters);
    const changed = updateURL(emptyFilters, 1);
    if (!changed) {
      updateParams({
        page: 1,
        priceMin: undefined,
        priceMax: undefined,
        areaMin: undefined,
        areaMax: undefined,
        propertyStatus: undefined,
        transactionType: undefined,
        propertyType: undefined,
        direction: undefined,
        legalStatus: undefined,
        city: undefined,
        district: undefined,
      });
    }
  };

  const getHeaderTitle = () => {
    if (filters.transactionType === TransactionType.SELL) return "Nhà Đất Bán";
    if (filters.transactionType === TransactionType.RENT) return "Nhà Cho Thuê";
    return "Tất Cả Bất Động Sản";
  };

  const getHeaderDescription = () => {
    if (filters.transactionType === TransactionType.SELL)
      return "Danh sách bất động sản chính chủ, pháp lý minh bạch đang sẵn sàng giao dịch.";
    if (filters.transactionType === TransactionType.RENT)
      return "Tổng hợp các bất động sản cho thuê uy tín, đầy đủ giấy tờ hợp pháp.";
    return "Khám phá danh sách bất động sản sổ đỏ đa dạng, thông tin minh bạch và an toàn.";
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  if (error) {
    return (
      <div className="container-luxury py-12 text-center">
        <div className="rounded-2xl border border-red-100 bg-red-50/50 p-8 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-500" />
          </div>
          <p className="font-semibold text-charcoal-800 mb-2">
            Có lỗi xảy ra khi tải danh sách
          </p>
          <p className="text-sm text-neutral-500 mb-4">{error}</p>
          <button
            onClick={() => updateParams({})}
            className="btn-danger"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-luxury py-8 lg:py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-gold-50 border border-gold-200">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-500" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-gold-700">
            Sổ đỏ chính chủ
          </span>
        </div>

        <h1 className="section-heading mb-4">{getHeaderTitle()}</h1>
        <p className="section-subheading max-w-2xl mx-auto mb-6">
          {getHeaderDescription()}
        </p>

        {/* Results count */}
        {!loading && pagination.total > 0 && (
          <p className="text-sm text-neutral-500">
            Tìm thấy <span className="font-semibold text-charcoal-800">{pagination.total}</span> bất động sản
          </p>
        )}

        {/* Mock data notice */}
        {isUsingMockData && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 mx-auto max-w-2xl inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4 shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l6.518 11.59c.75 1.334-.213 2.98-1.742 2.98H3.48c-1.53 0-2.493-1.646-1.743-2.98L8.257 3.099zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-2a1 1 0 01-1-1V8a1 1 0 112 0v2a1 1 0 01-1 1z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-xs sm:text-sm font-medium">
              Đang hiển thị sản phẩm mẫu. Dữ liệu thực sẽ được cập nhật sau.
            </span>
          </motion.div>
        )}
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-8"
      >
        {/* Filter Toggle Bar */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-charcoal-700 hover:text-gold-600 transition-colors"
          >
            <Funnel className="w-5 h-5" />
            <span className="font-semibold">Bộ lọc</span>
            {activeFilterCount > 0 && (
              <span className="px-2 py-0.5 bg-gold-500 text-white text-xs font-bold rounded-full">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-3">
            {activeFilterCount > 0 && (
              <button
                onClick={handleClearFilters}
                className="text-sm text-neutral-500 hover:text-red-500 transition-colors flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                Xóa lọc
              </button>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="luxury-card"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {/* Transaction Type */}
              <div>
                <label className="luxury-label">Loại giao dịch</label>
                <select
                  name="transactionType"
                  value={filters.transactionType}
                  onChange={handleFilterChange}
                  className="luxury-select"
                >
                  <option value="">Tất cả</option>
                  <option value={TransactionType.SELL}>Nhà đất bán</option>
                  <option value={TransactionType.RENT}>Nhà cho thuê</option>
                </select>
              </div>

              {/* Property Type */}
              <div>
                <label className="luxury-label">Loại bất động sản</label>
                <select
                  name="propertyType"
                  value={filters.propertyType}
                  onChange={handleFilterChange}
                  className="luxury-select"
                >
                  <option value="">Tất cả</option>
                  {Object.values(PropertyType).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div>
                <label className="luxury-label">Tỉnh / Thành phố</label>
                <input
                  type="text"
                  name="city"
                  value={filters.city}
                  onChange={handleFilterChange}
                  className="luxury-input"
                  placeholder="Ví dụ: TP.HCM"
                />
              </div>

              {/* District */}
              <div>
                <label className="luxury-label">Quận / Huyện</label>
                <input
                  type="text"
                  name="district"
                  value={filters.district}
                  onChange={handleFilterChange}
                  className="luxury-input"
                  placeholder="Ví dụ: Bình Tân"
                />
              </div>

              {/* Price Min */}
              <div>
                <label className="luxury-label">Giá tối thiểu (VNĐ)</label>
                <input
                  type="number"
                  name="priceMin"
                  value={filters.priceMin}
                  onChange={handleFilterChange}
                  className="luxury-input"
                  placeholder="VD: 500000000"
                />
              </div>

              {/* Price Max */}
              <div>
                <label className="luxury-label">Giá tối đa (VNĐ)</label>
                <input
                  type="number"
                  name="priceMax"
                  value={filters.priceMax}
                  onChange={handleFilterChange}
                  className="luxury-input"
                  placeholder="VD: 2000000000"
                />
              </div>

              {/* Area Min */}
              <div>
                <label className="luxury-label">Diện tích tối thiểu (m²)</label>
                <input
                  type="number"
                  name="areaMin"
                  value={filters.areaMin}
                  onChange={handleFilterChange}
                  className="luxury-input"
                  placeholder="VD: 50"
                />
              </div>

              {/* Area Max */}
              <div>
                <label className="luxury-label">Diện tích tối đa (m²)</label>
                <input
                  type="number"
                  name="areaMax"
                  value={filters.areaMax}
                  onChange={handleFilterChange}
                  className="luxury-input"
                  placeholder="VD: 200"
                />
              </div>

              {/* Direction */}
              <div>
                <label className="luxury-label">Hướng nhà</label>
                <select
                  name="direction"
                  value={filters.direction}
                  onChange={handleFilterChange}
                  className="luxury-select"
                >
                  <option value="">Tất cả</option>
                  {Object.values(HouseDirection).map((dir) => (
                    <option key={dir} value={dir}>
                      {dir}
                    </option>
                  ))}
                </select>
              </div>

              {/* Legal Status */}
              <div>
                <label className="luxury-label">Pháp lý</label>
                <select
                  name="legalStatus"
                  value={filters.legalStatus}
                  onChange={handleFilterChange}
                  className="luxury-select"
                >
                  <option value="">Tất cả</option>
                  {Object.values(LegalStatus).map((legal) => (
                    <option key={legal} value={legal}>
                      {legal}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="luxury-label">Trạng thái</label>
                <select
                  name="propertyStatus"
                  value={filters.propertyStatus}
                  onChange={handleFilterChange}
                  className="luxury-select"
                >
                  <option value="">Tất cả</option>
                  <option value={PropertyStatus.AVAILABLE}>Còn trống</option>
                  <option value={PropertyStatus.SOLD}>Đã bán</option>
                  <option value={PropertyStatus.RENTED}>Đã cho thuê</option>
                  <option value={PropertyStatus.PENDING}>Đang giao dịch</option>
                </select>
              </div>
            </div>

            {/* Filter Actions */}
            <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-neutral-100">
              <button
                onClick={handleClearFilters}
                className="btn-secondary"
                disabled={loading}
              >
                <X className="w-4 h-4" />
                Xóa bộ lọc
              </button>
              <button
                onClick={handleApplyFilters}
                className="btn-primary"
                disabled={loading}
              >
                <MagnifyingGlass className="w-4 h-4" />
                {loading ? "Đang tải..." : "Tìm kiếm"}
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Property Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-2xl bg-white border border-neutral-100"
            >
              <div className="aspect-[4/3] bg-neutral-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-neutral-200 rounded w-3/4" />
                <div className="h-5 bg-neutral-200 rounded w-1/2" />
                <div className="h-3 bg-neutral-200 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {properties.length > 0 ? (
            <>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.05 },
                  },
                }}
              >
                {properties.map((property, index) => (
                  <motion.div
                    key={property.slug}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 },
                    }}
                  >
                    <PropertyCard
                      property={
                        {
                          ...property,
                          authorData: property.author
                            ? typeof property.author === "string"
                              ? userDataMap[property.author]
                              : userDataMap[property.author.id]
                            : null,
                        } as unknown as IPropertyPost
                      }
                    />
                  </motion.div>
                ))}
              </motion.div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      pagination.page === 1
                        ? "cursor-not-allowed text-neutral-300"
                        : "text-charcoal-700 hover:bg-cream-100"
                    }`}
                  >
                    Trước
                  </button>

                  {getPageNumbers(pagination.page, pagination.totalPages).map(
                    (page, idx) =>
                      page === "ellipsis" ? (
                        <span
                          key={`ellipsis-${idx}`}
                          className="px-2 text-neutral-300"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                            page === pagination.page
                              ? "bg-gold-500 text-white shadow-lg shadow-gold-500/30"
                              : "text-charcoal-700 hover:bg-cream-100"
                          }`}
                        >
                          {page}
                        </button>
                      ),
                  )}

                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      pagination.page === pagination.totalPages
                        ? "cursor-not-allowed text-neutral-300"
                        : "text-charcoal-700 hover:bg-cream-100"
                    }`}
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-16 text-center">
              <div className="mx-auto max-w-md rounded-2xl bg-white p-10 shadow-card border border-neutral-100">
                <div className="w-16 h-16 rounded-full bg-gold-100 flex items-center justify-center mx-auto mb-4">
                  <MagnifyingGlass className="w-8 h-8 text-gold-500" />
                </div>
                <p className="text-lg font-semibold text-charcoal-800 mb-2">
                  Không tìm thấy bất động sản nào
                </p>
                <p className="text-sm text-neutral-500 mb-6">
                  Thử thay đổi bộ lọc hoặc quay lại sau
                </p>
                <button
                  onClick={handleClearFilters}
                  className="btn-primary"
                >
                  <X className="w-4 h-4" />
                  Xóa bộ lọc
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PropertyList;
