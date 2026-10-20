"use client";

import { packageBookingHref } from "../../booking/utils/bookingHelpers";

import { useEffect, useState, useMemo } from "react";
import { analyticsEventId, searchAnalytics } from '@/common/utils/searchAnalytics';
import Link from "next/link";
import {
  Stethoscope,
  Clock,
  ShieldCheck,
  Building2,
  ChevronRight,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  Activity,
  Share2,
  Check,
  Heart,
  PhoneCall,
  Info,
} from "lucide-react";
import { useServicePackageDetailQuery } from "../hooks/useServicePackages";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { useBehaviorTracker } from "@/common/hooks/useBehaviorTracker";
import { getBranchSlug, getSpecialtySlug, getServicePackageSlug, getDoctorSlug } from "@/common/utils/slug";
import RecentlyViewedSection from "./RecentlyViewedSection";

const formatVND = (price: number) => Number(price).toLocaleString("vi-VN") + " đ";

interface PackageDetailClientProps {
  slug: string;
}

const SPECIALTY_COVER_IMAGES: Record<string, string> = {
  tim_mach: "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=800&auto=format&fit=crop&q=80",
  tieu_hoa: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&auto=format&fit=crop&q=80",
  co_xuong_khop: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&auto=format&fit=crop&q=80",
  tong_quat: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80",
  nhi_khoa: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&auto=format&fit=crop&q=80",
  da_lieu: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop&q=80",
};

const DEFAULT_COVER_IMAGES = [
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=800&auto=format&fit=crop&q=80",
];

const getPackageCoverImage = (name: string, specialtyName?: string, customImage?: string): string => {
  if (customImage && customImage.trim()) return customImage;
  const combined = (name + " " + (specialtyName || "")).toLowerCase();
  if (combined.includes("tim") || combined.includes("mạch") || combined.includes("huyết áp")) {
    return SPECIALTY_COVER_IMAGES.tim_mach;
  }
  if (combined.includes("tiêu hóa") || combined.includes("gan") || combined.includes("mật") || combined.includes("dạ dày")) {
    return SPECIALTY_COVER_IMAGES.tieu_hoa;
  }
  if (combined.includes("ngoại") || combined.includes("chấn thương") || combined.includes("khớp") || combined.includes("xương")) {
    return SPECIALTY_COVER_IMAGES.co_xuong_khop;
  }
  if (combined.includes("nhi")) {
    return SPECIALTY_COVER_IMAGES.nhi_khoa;
  }
  if (combined.includes("da") || combined.includes("liễu")) {
    return SPECIALTY_COVER_IMAGES.da_lieu;
  }
  if (combined.includes("tổng quát") || combined.includes("cơ bản") || combined.includes("đa khoa")) {
    return SPECIALTY_COVER_IMAGES.tong_quat;
  }
  const hash = combined.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return DEFAULT_COVER_IMAGES[hash % DEFAULT_COVER_IMAGES.length];
};

const getReceptionLabel = (days: { branchId: string; dayOfWeek: number; sessions: string[] }[] = [], branchId?: string) => {
  const selected = branchId ? days.filter((day) => day.branchId === branchId) : days;
  if (!selected.length) return 'Chưa mở lịch tiếp nhận';
  if (!branchId && new Set(selected.map((day) => day.branchId)).size > 1) return 'Theo lịch tiếp nhận từng cơ sở';
  const labels: Record<string, string> = { MORNING: 'Sáng 07:30–11:30', AFTERNOON: 'Chiều 13:30–17:00', EVENING: 'Tối 17:00–20:30' };
  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const groups = new Map<string, string[]>();
  for (const day of selected) {
    const label = [...day.sessions].sort().map((session) => labels[session]).join(', ');
    groups.set(label, [...(groups.get(label) || []), dayNames[day.dayOfWeek]]);
  }
  return [...groups].map(([label, days]) => `${days.length === 7 ? 'Cả tuần' : days.join(', ')}: ${label}`).join(' · ');
};

export default function PackageDetailClient({ slug }: PackageDetailClientProps) {
  const { data: pkg, isLoading, isError } = useServicePackageDetailQuery(slug);
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const { trackViewPackage } = useBehaviorTracker();

  const [activeBranchId, setActiveBranchId] = useState<string>("");
  const selectedDoctorId = "";
  const [copied, setCopied] = useState(false);
  const analyticsViewId = useMemo(() => analyticsEventId(), [slug, activeBranchId]);
  useEffect(() => {
    if (pkg?.id && activeBranchId) void searchAnalytics.view(pkg.id, activeBranchId, analyticsViewId).catch(() => {});
  }, [pkg?.id, activeBranchId, analyticsViewId]);

  // Sync selected branch
  useEffect(() => {
    if (pkg?.branches?.length > 0) {
      const match = pkg.branches.find((b: any) => b.id === selectedBranchId);
      if (match) {
        setActiveBranchId(match.id);
      } else {
        setActiveBranchId(pkg.branches[0].id);
      }
    }
  }, [pkg?.branches, selectedBranchId]);

  // Track Recently Viewed & Interest Behavior
  useEffect(() => {
    if (pkg?.id) {
      trackViewPackage(pkg.id, pkg.specialtyId ?? undefined, {
        name: pkg.name,
        code: pkg.code,
        price: Number(pkg.price),
        durationMin: pkg.durationMin,
        specialtyName: pkg.specialty?.name || "Khám tổng quát",
        description: pkg.description || undefined,
        image: getPackageCoverImage(pkg.name, pkg.specialty?.name, (pkg as any).imageUrl),
      });
    }
  }, [pkg?.id, pkg?.specialtyId, pkg?.name, pkg?.code, pkg?.price, pkg?.durationMin, pkg?.specialty?.name, pkg?.description, trackViewPackage]);

  const activeBranch = useMemo(() => {
    if (!pkg?.branches?.length) return null;
    return pkg.branches.find((b: any) => b.id === activeBranchId) || pkg.branches[0];
  }, [pkg?.branches, activeBranchId]);

  const bookingHref = useMemo(() => {
    if (!pkg) return "/dat-lich";
    const branchSlug = activeBranch ? getBranchSlug(activeBranch) : "";
    const packageSlug = getServicePackageSlug(pkg);
    const specialtySlug = pkg.specialty ? getSpecialtySlug(pkg.specialty) : "";
    const doctor = pkg.doctors?.find((d: any) => d.id === selectedDoctorId);
    const doctorSlug = doctor ? getDoctorSlug(doctor) : "";

    const method = pkg.bookingMethods?.find((method: { branchId: string; code: string }) => method.branchId === activeBranch?.id);
    let url = packageBookingHref(method?.code, packageSlug, branchSlug, specialtySlug);

    if (doctorSlug && url.startsWith('/dat-lich?')) {
      url += `&doctor=${doctorSlug}`;
    }
    return url;
  }, [pkg, activeBranch, selectedDoctorId]);

  const [isFavorite, setIsFavorite] = useState(false);

  // Sync Favorite state from localStorage
  useEffect(() => {
    if (typeof window !== "undefined" && pkg?.id) {
      try {
        const raw = localStorage.getItem("vitacare_favorite_packages");
        if (raw) {
          const list = JSON.parse(raw);
          if (Array.isArray(list)) {
            setIsFavorite(list.some((item: any) => item.id === pkg.id || item.slug === pkg.slug));
          }
        }
      } catch {
        // ignore
      }
    }
  }, [pkg?.id, pkg?.slug]);

  const handleToggleFavorite = () => {
    if (typeof window === "undefined" || !pkg) return;
    try {
      const raw = localStorage.getItem("vitacare_favorite_packages");
      let list: any[] = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) list = [];

      const exists = list.some((item: any) => item.id === pkg.id || item.slug === pkg.slug);
      if (exists) {
        list = list.filter((item: any) => item.id !== pkg.id && item.slug !== pkg.slug);
        setIsFavorite(false);
      } else {
        list.push({
          id: pkg.id,
          slug: pkg.slug,
          code: pkg.code,
          name: pkg.name,
          price: Number(pkg.price),
          specialtyName: pkg.specialty?.name,
          savedAt: new Date().toISOString(),
        });
        setIsFavorite(true);
      }
      localStorage.setItem("vitacare_favorite_packages", JSON.stringify(list));
    } catch {
      setIsFavorite(!isFavorite);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="h-5 w-48 bg-slate-200 animate-pulse rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-48 bg-slate-200 animate-pulse rounded" />
              <div className="h-64 bg-slate-200 animate-pulse rounded" />
            </div>
            <div className="h-80 bg-slate-200 animate-pulse rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !pkg) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded shadow-sm max-w-md w-full text-center space-y-4 border border-slate-200">
          <div className="w-12 h-12 rounded bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Không tìm thấy gói khám</h2>
          <p className="text-sm text-slate-500">
            Gói dịch vụ bạn đang tìm kiếm có thể đã ngừng hoạt động hoặc đường dẫn không chính xác.
          </p>
          <div className="pt-2">
            <Link
              href="/dich-vu"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-emerald-800 text-white font-semibold text-sm hover:bg-emerald-900 transition cursor-pointer shadow-xs"
            >
              Quay lại danh mục dịch vụ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const coverImageUrl = getPackageCoverImage(pkg.name, pkg.specialty?.name, (pkg as any).imageUrl);

  return (
    <div className="w-full bg-[#f8fafc] min-h-screen pb-14">
      {/* BREADCRUMBS */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <Link href="/" className="hover:text-emerald-700 transition">
              Trang chủ
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link href="/dich-vu" className="hover:text-emerald-700 transition">
              Dịch vụ & Gói khám
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            {pkg.specialty && (
              <>
                <Link
                  href={`/dich-vu?specialty=${pkg.specialty.id}`}
                  className="hover:text-emerald-700 transition truncate max-w-[150px]"
                >
                  {pkg.specialty.name}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </>
            )}
            <span className="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-none">
              {pkg.name}
            </span>
          </nav>
        </div>
      </div>

      {/* MAIN CONTAINER: DUY NHẤT 1 KHỐI CARD DUY NHẤT TRÊN TOÀN BỘ TRANG */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <article className="bg-white rounded border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-7">

          {/* ========================================================================= */}
          {/* PHẦN 1: HERO SHOWCASE & ĐẶT LỊCH (HIỂN THỊ CHUNG ĐỒNG NHẤT LIỀN MẠCH)      */}
          {/* ========================================================================= */}
          <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
            {/* Ảnh đại diện gói khám */}
            <div className="w-full lg:w-64 h-52 lg:h-56 rounded overflow-hidden relative shadow-2xs border border-slate-200 shrink-0 bg-slate-100">
              <img
                src={coverImageUrl}
                alt={pkg.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thông tin chính */}
            <div className="flex-1 space-y-3 min-w-0 w-full">
              {/* Badges & Share */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                    {pkg.specialty?.name || "Khám chuyên khoa"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    aria-label={isFavorite ? "Đã lưu yêu thích" : "Thêm vào yêu thích"}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded border text-xs font-medium transition cursor-pointer ${isFavorite
                      ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-rose-600 text-rose-600" : "text-slate-500"}`} />
                    <span>{isFavorite ? "Đã lưu" : "Yêu thích"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium transition cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copied ? "Đã chép link" : "Chia sẻ"}</span>
                  </button>
                </div>
              </div>

              {/* Tiêu đề gói khám (trái) + Giá tiền nổi bật (phải cùng hàng) */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-6 pt-0.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug flex-1">
                  {pkg.name}
                </h1>

                {/* Giá tiền ở góc trên bên phải cùng hàng với Tiêu đề */}
                <div className="sm:text-right shrink-0">
                  <div className="text-[11px] text-slate-500 font-medium">Chi phí trọn gói</div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-800 tracking-tight">
                    {formatVND(pkg.price)}
                  </div>
                  <div className="text-[10.5px] text-slate-400 italic">
                    (Đã gồm phí khám & tư vấn)
                  </div>
                </div>
              </div>

              {/* Thông số tổng quan: Font chữ to rõ ràng (text-sm) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-600 pt-1">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-500">Thời lượng:</span>
                  <strong className="font-semibold text-slate-900">{pkg.durationMin ? `${pkg.durationMin} phút` : "20 - 45 phút"}</strong>
                </div>
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-500">Khung giờ:</span>
                  <strong className="font-semibold text-slate-900">{getReceptionLabel(pkg.receptionSchedules, activeBranchId || selectedBranchId || undefined)}</strong>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-500 shrink-0">Cơ sở:</span>
                  <strong className="font-semibold text-slate-900 truncate">
                    {Array.isArray(pkg.branches) && pkg.branches.length > 0
                      ? pkg.branches.map((b: any) => b.name).join(", ")
                      : "Hệ thống VitaCare Clinic"}
                  </strong>
                </div>
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-500">Chuyên khoa:</span>
                  <strong className="font-semibold text-slate-900">
                    {pkg.specialty?.name || "Khám đa khoa"}
                  </strong>
                </div>
              </div>

              {/* Thanh hành động Đặt lịch ngay & Hỗ trợ */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-700" />
                    Tư vấn nhanh: <a href="tel:19006868" className="text-emerald-800 font-bold hover:underline">1900 6868</a>
                  </span>
                  <span className="hidden md:inline text-slate-300">•</span>
                  <span className="hidden md:inline text-slate-500">Hỗ trợ đặt hẹn 24/7</span>
                </div>

                <div>
                  <Link
                    href={bookingHref}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm transition cursor-pointer shadow-xs"
                  >
                    <span>ĐẶT LỊCH NGAY</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

            </div>
          </div>

          <hr className="border-slate-100" />

          {/* ========================================================================= */}
          {/* KHỐI LÝ DO CHỌN / CĂN CỨ ĐỀ XUẤT Y KHOA                                   */}
          {/* ========================================================================= */}
          <section className="bg-emerald-50/60 rounded border border-emerald-200/80 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base">
              <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0" />
              <h2>Lý do chọn &amp; Căn cứ đề xuất y khoa</h2>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p>
                {pkg.description || "Gói khám được xây dựng và chuẩn hóa bởi đội ngũ bác sĩ chuyên khoa, giúp tầm soát sớm các yếu tố nguy cơ và bảo vệ sức khỏe toàn diện."}
              </p>

              {Array.isArray(pkg.symptoms) && pkg.symptoms.length > 0 && (
                <div className="flex flex-wrap items-baseline gap-1.5 pt-1 text-xs sm:text-[13px]">
                  <span className="font-semibold text-emerald-950 shrink-0">Chỉ định phù hợp:</span>
                  <span className="text-slate-700">{pkg.symptoms.join(" · ")}</span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-emerald-200/60 flex items-center gap-1.5 text-[11.5px] text-emerald-900/80 italic">
              <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0 not-italic" />
              <span>* Lưu ý: Các thông tin và đề xuất trên mang tính chất tham khảo, không thay thế cho chẩn đoán y khoa trực tiếp từ bác sĩ chuyên môn.</span>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* ========================================================================= */}
          {/* PHẦN 2: CHI TIẾT THÔNG TIN GÓI KHÁM                                       */}
          {/* ========================================================================= */}
          <div className="space-y-4">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Chi tiết thông tin gói khám
            </h2>

            {/* Thông tin chi tiết: Mô tả, Phù hợp, Lưu ý */}
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {pkg.description && (
                <div>
                  <span className="font-bold text-slate-900">Mô tả: </span>
                  <span className="whitespace-pre-line text-slate-700">{pkg.description}</span>
                </div>
              )}

              {Array.isArray(pkg.symptoms) && pkg.symptoms.length > 0 && (
                <div>
                  <span className="font-bold text-slate-900">Phù hợp: </span>
                  <span className="text-slate-700">{pkg.symptoms.join(", ")}</span>
                </div>
              )}

              {pkg.notes && (
                <div>
                  <span className="font-bold text-slate-900">Lưu ý: </span>
                  <span className="text-900 font-medium whitespace-pre-line">{pkg.notes}</span>
                </div>
              )}
            </div>
          </div>

          <hr className="border-slate-100" />

          <div className="bg-amber-50/75 rounded border border-amber-200/80 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-900">
              <Lightbulb className="w-4 h-4 text-amber-700 shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold text-amber-950">
                Lưu ý quan chung:
              </h3>
            </div>
            <ul className="text-xs text-amber-950/90 space-y-1.5 pl-5 list-disc leading-relaxed">
              {pkg.notes && (
                <li>
                  <strong className="text-amber-950">Dặn dò chuyên môn gói khám: </strong>
                  <span className="whitespace-pre-line font-medium">{pkg.notes}</span>
                </li>
              )}
              <li>
                <strong>Mang theo đơn thuốc hoặc mẫu sản phẩm:</strong> Mang theo các toa thuốc, sản phẩm đang dùng hoặc kết quả khám cũ để bác sĩ đối chiếu.
              </li>
              <li>
                <strong>Chuẩn bị trước khi khám:</strong> Tránh trang điểm đậm (đối với khám Da liễu/soi da) hoặc nhịn ăn sáng (đối với xét nghiệm máu).
              </li>
              <li>
                <strong>Giấy tờ tùy thân:</strong> Xuất trình CCCD/VNeID hoặc thẻ BHYT tại quầy tiếp đón để check-in nhanh bằng mã QR.
              </li>
            </ul>
          </div>

        </article>
      </div>

      {/* GÓI KHÁM ĐÃ XEM GẦN ĐÂY */}
      <RecentlyViewedSection />
    </div>
  );
}

