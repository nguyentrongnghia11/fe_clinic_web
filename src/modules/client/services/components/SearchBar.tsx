"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2, ArrowRight, MapPin } from "lucide-react";
import { searchService } from '../services/search.service';
import { useAuth } from '@/context/AuthContext';
import type { SearchPackageItem, SearchDoctorItem, SearchBranchItem } from '../models/search.model';

const formatVND = (price: number) => Number(price).toLocaleString("vi-VN") + " đ";

const PACKAGE_THUMBNAILS: Record<string, string> = {
  tim_mach: "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=240&auto=format&fit=crop&q=80",
  tieu_hoa: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=240&auto=format&fit=crop&q=80",
  co_xuong_khop: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=240&auto=format&fit=crop&q=80",
  tong_quat: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=240&auto=format&fit=crop&q=80",
  nhi_khoa: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=240&auto=format&fit=crop&q=80",
  da_lieu: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=240&auto=format&fit=crop&q=80",
};

const getPackageThumbnail = (name: string, specialtyName?: string): string => {
  const combined = `${name} ${specialtyName || ""}`.toLowerCase();
  if (combined.includes("tim") || combined.includes("mạch") || combined.includes("huyết áp")) return PACKAGE_THUMBNAILS.tim_mach;
  if (combined.includes("tiêu hóa") || combined.includes("gan") || combined.includes("mật") || combined.includes("dạ dày")) return PACKAGE_THUMBNAILS.tieu_hoa;
  if (combined.includes("ngoại") || combined.includes("chấn thương") || combined.includes("khớp") || combined.includes("xương")) return PACKAGE_THUMBNAILS.co_xuong_khop;
  if (combined.includes("nhi")) return PACKAGE_THUMBNAILS.nhi_khoa;
  if (combined.includes("da") || combined.includes("liễu")) return PACKAGE_THUMBNAILS.da_lieu;
  if (combined.includes("tổng quát") || combined.includes("cơ bản") || combined.includes("đa khoa")) return PACKAGE_THUMBNAILS.tong_quat;
  return "/imgs/package-cover.jpg";
};

export interface SearchBarProps {
  initialQuery?: string;
  selectedBranchId?: string;
  onSearch?: (query: string, results: SearchPackageItem[]) => void;
  onClear?: () => void;
  showDropdown?: boolean;
  placeholder?: string;
  className?: string;
}

export default function SearchBar({
  initialQuery = "",
  selectedBranchId,
  onSearch,
  onClear,
  showDropdown = false,
  placeholder = "Mô tả triệu chứng, tìm gói khám, bác sĩ hoặc cơ sở...",
  className = "",
}: SearchBarProps) {
  const router = useRouter();
  const { isInitializing } = useAuth();
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchPackageItem[]>([]);
  const [doctorResults, setDoctorResults] = useState<SearchDoctorItem[]>([]);
  const [branchResults, setBranchResults] = useState<SearchBranchItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const executionRef = useRef<{ key: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const branchRef = useRef(selectedBranchId);


  useEffect(() => {
    if (!isInitializing && query.trim().length >= 2) void executeSearch(query);
  }, [isInitializing]);

  const resetSearch = () => {
    abortRef.current?.abort();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setResults([]); setDoctorResults([]); setBranchResults([]);
    setLoading(false); setError(null); setIsOpen(false);
  };

  useEffect(() => () => {
    abortRef.current?.abort();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  useEffect(() => {
    if (branchRef.current === selectedBranchId) return;
    branchRef.current = selectedBranchId;
    resetSearch();
    executionRef.current = null;
    if (query.trim().length >= 2) void executeSearch(query);
  }, [selectedBranchId]);

  // Sync initial query
  useEffect(() => {
    const key = `${selectedBranchId || 'all'}:${initialQuery.trim().toLowerCase()}`;
    if (executionRef.current?.key !== key) {
      executionRef.current = { key };
    }
    resetSearch();
    setQuery(initialQuery);
    if (initialQuery.trim().length >= 2) void executeSearch(initialQuery);
  }, [initialQuery]);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const executeSearch = async (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2 || trimmed.length > 200) {
      resetSearch();
      onClear?.();
      return;
    }
    if (isInitializing) return;

    // Không kích hoạt tìm kiếm lại nếu từ khóa (sau khi trim) không hề thay đổi
    const key = `${selectedBranchId || 'all'}:${trimmed.toLowerCase()}`;
    if (key === executionRef.current?.key && abortRef.current && !abortRef.current.signal.aborted) {
      const hasAny = results.length > 0 || doctorResults.length > 0 || branchResults.length > 0;
      if (showDropdown && hasAny) {
        setIsOpen(true);
      }
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    if (executionRef.current?.key !== key) executionRef.current = { key };
    setLoading(true);
    setError(null);

    try {
      const res = await searchService.search(trimmed, selectedBranchId, controller.signal);
      if (controller.signal.aborted) return;
      if (res.partial) {
        executionRef.current = null;
        setError('Một số kết quả chưa tải được. Vui lòng thử lại.');
      }
      const pkgs = res?.packages || [];
      const docs = res?.doctors || [];
      const branches = res?.branches || [];
      setResults(pkgs);
      setDoctorResults(docs);
      setBranchResults(branches);

      const hasAny = pkgs.length > 0 || docs.length > 0 || branches.length > 0;
      if (showDropdown && hasAny) {
        setIsOpen(true);
      }
      onSearch?.(trimmed, pkgs);
    } catch (err: any) {
      if (controller.signal.aborted) return;
      executionRef.current = null;
      console.error("Search failed:", err);
      setError("Không thể kết nối đến máy chủ.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  const handleChange = (value: string) => {
    resetSearch();
    executionRef.current = null;
    setQuery(value);
    if (!value.trim()) {
      onClear?.();
      return;
    }
    timeoutRef.current = setTimeout(() => void executeSearch(value), 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const trimmed = query.trim();
    if (trimmed) {
      if (onSearch) {
        void executeSearch(trimmed);
      } else {
        const key = `${selectedBranchId || 'all'}:${trimmed.toLowerCase()}`;
        if (executionRef.current?.key !== key) executionRef.current = { key };
        router.push(`/dich-vu?q=${encodeURIComponent(trimmed)}`);
      }
      setIsOpen(false);
    }
  };

  const handleSelectPackage = async (pkg: SearchPackageItem) => {
    setIsOpen(false);
    const slug = pkg.code ? pkg.code.toLowerCase() : pkg.id;
    router.push(`/dich-vu/${slug}`);
  };

  const handleSelectDoctor = async (doc: SearchDoctorItem) => {
    setIsOpen(false);
    router.push(`/dat-lich?flow=doctor&doctorId=${encodeURIComponent(doc.id)}`);
  };

  const handleSelectBranch = async (branch: SearchBranchItem) => {
    setIsOpen(false);
    router.push(`/dat-lich?branchId=${encodeURIComponent(branch.id)}`);
  };

  return (
    <div ref={containerRef} className={`relative ${isOpen ? 'z-[100]' : 'z-20'} w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          {/* Icon kính lúp ở đầu thanh tìm kiếm */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-400">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
            ) : (
              <Search className="w-4 h-4 text-slate-400" />
            )}
          </div>

          {/* Ô nhập liệu: Bo góc mềm mại, nền trắng sạch */}
          <input
            type="text"
            maxLength={200}
            value={query}
            onChange={event => handleChange(event.target.value)}
            onFocus={() => {
              const hasAny = results.length > 0 || doctorResults.length > 0 || branchResults.length > 0;
              if (showDropdown && hasAny) setIsOpen(true);
            }}
            placeholder={placeholder}
            className="w-full h-12 pl-11 pr-11 rounded-lg bg-white border border-slate-200/90 shadow-sm hover:border-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-100 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none transition"
          />

          {query && (
            <button
              type="button"
              onClick={() => handleChange('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition cursor-pointer"
              title="Xóa tìm kiếm"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>
      {error && (
        <div role="alert" className="mt-2 text-xs text-slate-600">
          {error}
          <button type="button" className="ml-2 font-semibold" onClick={() => void executeSearch(query)}>Thử lại</button>
        </div>
      )}
      {/* Danh sách kết quả gợi ý trực tiếp phân nhóm rõ ràng: Cơ sở, Bác sĩ, Gói khám */}
      {showDropdown && isOpen && (results.length > 0 || doctorResults.length > 0 || branchResults.length > 0) && (
        <div className="absolute left-0 right-0 top-full mt-2 z-[9999] bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">

          {/* Danh sách phân nhóm */}
          <div className="max-h-[min(26rem,65vh)] overflow-y-auto divide-y divide-slate-100">
            {/* 1. Nhóm Cơ sở y tế */}
            {branchResults.length > 0 && (
              <div className="py-2">
                <div className="px-4 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Cơ sở y tế ({branchResults.length})
                </div>
                {branchResults.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelectBranch(b)}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="w-11 h-11 shrink-0 rounded-lg border border-slate-200 bg-slate-100 overflow-hidden">
                      <img src="/imgs/home/hero-hospital-bg.jpg" alt={b.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-xs sm:text-sm text-slate-900">
                        {b.name}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                        <span className="truncate">{b.address}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 2. Nhóm Bác sĩ chuyên khoa */}
            {doctorResults.length > 0 && (
              <div className="py-2">
                <div className="px-4 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Bác sĩ chuyên khoa ({doctorResults.length})
                </div>
                {doctorResults.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => handleSelectDoctor(doc)}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="w-11 h-11 shrink-0 rounded-full border border-slate-200 bg-slate-100 overflow-hidden">
                      <img src={doc.avatarUrl || "/imgs/home/doctor-sample1.jpg"} alt={doc.fullName} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-xs sm:text-sm text-slate-900">
                          {doc.fullName}
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {doc.academicRank}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        Chuyên khoa: {doc.specialties?.length ? doc.specialties.join(', ') : 'Đa khoa'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 3. Nhóm Gói khám y tế */}
            {results.length > 0 && (
              <div className="py-2">
                <div className="px-4 py-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Gói khám &amp; Dịch vụ ({results.length})
                </div>
                {results.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="w-11 h-11 shrink-0 rounded-lg border border-slate-200 bg-slate-100 overflow-hidden">
                      <img
                        src={pkg.imageUrl || getPackageThumbnail(pkg.name, pkg.specialtyName)}
                        alt={pkg.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/imgs/package-cover.jpg"; }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-xs sm:text-sm text-slate-900">
                          {pkg.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {pkg.description || `Chuyên khoa: ${pkg.specialtyName}`}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-900">
                          {pkg.price > 0 ? formatVND(pkg.price) : "Liên hệ"}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          • {pkg.specialtyName}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                router.push('/dich-vu');
              }}
              className="text-xs font-semibold text-black hover:text-emerald-700 transition inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Xem tất cả danh sách gói khám tại trang Dịch vụ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
