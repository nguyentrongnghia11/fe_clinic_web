"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { searchAnalytics } from '@/common/utils/searchAnalytics';
import { Search, X, Loader2, Stethoscope, ArrowRight, UserRound, MapPin, Building2 } from "lucide-react";
import {
  recommendationService,
  type SemanticSearchResultItem,
  type SearchDoctorItem,
  type SearchBranchItem,
} from "@/modules/client/home/services/recommendation.service";

const formatVND = (price: number) => Number(price).toLocaleString("vi-VN") + " đ";

export interface AiSearchBarProps {
  initialQuery?: string;
  selectedBranchId?: string;
  onSearch?: (query: string, results: SemanticSearchResultItem[]) => void;
  onClear?: () => void;
  showDropdown?: boolean;
  placeholder?: string;
  className?: string;
}

export default function AiSearchBar({
  initialQuery = "",
  selectedBranchId,
  onSearch,
  onClear,
  showDropdown = false,
  placeholder = "Mô tả triệu chứng, tìm gói khám, bác sĩ hoặc cơ sở...",
  className = "",
}: AiSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SemanticSearchResultItem[]>([]);
  const [doctorResults, setDoctorResults] = useState<SearchDoctorItem[]>([]);
  const [branchResults, setBranchResults] = useState<SearchBranchItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchIdRef = useRef<string | undefined>(undefined);
  useEffect(() => { searchAnalytics.resume(); }, []);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastExecutedQueryRef = useRef<string>("");
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const branchRef = useRef(selectedBranchId);
  useEffect(() => () => {
    requestIdRef.current++;
    abortRef.current?.abort();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);
  useEffect(() => {
    if (branchRef.current === selectedBranchId) return;
    branchRef.current = selectedBranchId;
    requestIdRef.current++;
    abortRef.current?.abort();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    lastExecutedQueryRef.current = "";
    setResults([]); setDoctorResults([]); setBranchResults([]);
    setLoading(false);
    if (query.trim().length >= 2) void executeSearch(query);
  }, [selectedBranchId]);

  // Sync initial query
  useEffect(() => {
    requestIdRef.current++;
    abortRef.current?.abort();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    lastExecutedQueryRef.current = "";
    setQuery(initialQuery);
    setResults([]); setDoctorResults([]); setBranchResults([]);
    setLoading(false);
    setError(null);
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
      lastExecutedQueryRef.current = "";
      setResults([]);
      setDoctorResults([]);
      setBranchResults([]);
      setIsOpen(false);
      if (onClear) onClear();
      return;
    }

    // Không kích hoạt tìm kiếm lại nếu từ khóa (sau khi trim) không hề thay đổi
    const key = `${selectedBranchId || 'all'}:${trimmed.toLowerCase()}`;
    if (key === lastExecutedQueryRef.current) {
      const hasAny = results.length > 0 || doctorResults.length > 0 || branchResults.length > 0;
      if (showDropdown && hasAny) {
        setIsOpen(true);
      }
      return;
    }

    const requestId = ++requestIdRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);

    try {
      const res = await recommendationService.semanticSearch(trimmed, selectedBranchId, controller.signal);
      if (requestId !== requestIdRef.current) return;
      searchIdRef.current = res.searchId;
      lastExecutedQueryRef.current = res.partial ? '' : key;
      if (res.partial) setError('Một số kết quả chưa tải được. Vui lòng thử lại.');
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
      if (onSearch) {
        onSearch(trimmed, pkgs);
      }
    } catch (err: any) {
      if (requestId !== requestIdRef.current) return;
      lastExecutedQueryRef.current = "";
      console.error("AI Semantic Search failed:", err);
      setError("Không thể kết nối đến máy chủ.");
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    requestIdRef.current++;
    abortRef.current?.abort();
    setLoading(false);
    setError(null);
    lastExecutedQueryRef.current = "";
    setResults([]); setDoctorResults([]); setBranchResults([]);
    const val = e.target.value;
    setQuery(val);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (!val.trim()) {
      lastExecutedQueryRef.current = "";
      setResults([]);
      setDoctorResults([]);
      setBranchResults([]);
      setIsOpen(false);
      if (onClear) onClear();
      return;
    }

    timeoutRef.current = setTimeout(() => {
      executeSearch(val);
    }, 500);
  };

  const handleClear = () => {
    requestIdRef.current++;
    abortRef.current?.abort();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setLoading(false);
    lastExecutedQueryRef.current = "";
    setQuery("");
    setResults([]);
    setDoctorResults([]);
    setBranchResults([]);
    setIsOpen(false);
    setError(null);
    if (onClear) onClear();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const trimmed = query.trim();
    if (trimmed) {
      if (`${selectedBranchId || 'all'}:${trimmed.toLowerCase()}` !== lastExecutedQueryRef.current) {
        executeSearch(trimmed);
      }
      router.push(`/dich-vu?q=${encodeURIComponent(trimmed)}`);
      setIsOpen(false);
    }
  };

  const handleSelectPackage = async (pkg: SemanticSearchResultItem) => {
    await searchAnalytics.click(searchIdRef.current, 'PACKAGE', pkg.id, results.findIndex(item => item.id === pkg.id) + 1).catch(() => {});
    setIsOpen(false);
    const slug = pkg.code ? pkg.code.toLowerCase() : pkg.id;
    router.push(`/dich-vu/${slug}`);
  };

  const handleSelectDoctor = async (doc: SearchDoctorItem) => {
    await searchAnalytics.click(searchIdRef.current, 'DOCTOR', doc.id, doctorResults.findIndex(item => item.id === doc.id) + 1).catch(() => {});
    setIsOpen(false);
    router.push(`/dat-lich?flow=doctor&doctorId=${encodeURIComponent(doc.id)}`);
  };

  const handleSelectBranch = async (branch: SearchBranchItem) => {
    await searchAnalytics.click(searchIdRef.current, 'BRANCH', branch.id, branchResults.findIndex(item => item.id === branch.id) + 1, branch.id).catch(() => {});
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
            onChange={handleChange}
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
              onClick={handleClear}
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
      {error && (
        <div role="alert" className="mt-2 text-xs text-slate-600">
          {error}
          <button type="button" className="ml-2 font-semibold" onClick={() => void executeSearch(query)}>Thử lại</button>
        </div>
      )}

      {/* Danh sách kết quả gợi ý trực tiếp phân nhóm rõ ràng: Cơ sở, Bác sĩ, Gói khám */}
      {showDropdown && isOpen && (results.length > 0 || doctorResults.length > 0 || branchResults.length > 0) && (
        <div className="absolute left-0 right-0 top-full mt-2 z-[9999] bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header kết quả */}
          <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs sm:text-sm font-bold text-slate-800">
              Kết quả tìm kiếm ({results.length + doctorResults.length + branchResults.length})
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                router.push('/dich-vu');
              }}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition cursor-pointer flex items-center gap-0.5"
            >
              <span>Xem tất cả</span>
              <span>&raquo;</span>
            </button>
          </div>

          {/* Danh sách phân nhóm */}
          <div className="max-h-[min(26rem,65vh)] overflow-y-auto divide-y divide-slate-100">
            {/* 1. Nhóm Cơ sở y tế */}
            {branchResults.length > 0 && (
              <div className="py-2">
                <div className="px-4 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-sky-600" />
                  <span>Cơ sở y tế ({branchResults.length})</span>
                </div>
                {branchResults.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelectBranch(b)}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer group"
                  >
                    <div className="w-7 h-7 shrink-0 rounded-lg border border-slate-200 bg-sky-50 flex items-center justify-center text-sky-600 shadow-2xs group-hover:border-sky-300 transition mt-0.5">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-sky-700 transition">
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
                <div className="px-4 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <UserRound className="w-3 h-3 text-indigo-600" />
                  <span>Bác sĩ chuyên khoa ({doctorResults.length})</span>
                </div>
                {doctorResults.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => handleSelectDoctor(doc)}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer group"
                  >
                    <div className="w-7 h-7 shrink-0 rounded-full border border-slate-200 bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-2xs overflow-hidden group-hover:border-indigo-300 transition mt-0.5">
                      {doc.avatarUrl ? (
                        <img src={doc.avatarUrl} alt={doc.fullName} className="w-full h-full object-cover" />
                      ) : (
                        <UserRound className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-indigo-700 transition">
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
                <div className="px-4 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Stethoscope className="w-3 h-3 text-emerald-600" />
                  <span>Gói khám &amp; Dịch vụ ({results.length})</span>
                </div>
                {results.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer group"
                  >
                    <div className="w-8 h-8 shrink-0 rounded-lg border border-slate-200 bg-emerald-50 flex items-center justify-center text-emerald-700 shadow-2xs group-hover:border-emerald-300 transition">
                      <Stethoscope className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-emerald-700 transition">
                          {pkg.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {pkg.description || `Chuyên khoa: ${pkg.specialtyName}`}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="font-bold text-emerald-700">
                          {pkg.price > 0 ? formatVND(pkg.price) : "Liên hệ"}
                        </span>
                        <span className="text-[10px] text-slate-400">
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
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition inline-flex items-center gap-1 cursor-pointer"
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
