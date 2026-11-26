"use client";

import { packageBookingHref } from "../../booking/utils/bookingHelpers";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Check, Heart, Share2 } from "lucide-react";
import { useServicePackageDetail } from "../hooks/useServicePackages";
import { useDirectoryStore } from "@/modules/client/directory/stores/directory.store";
import { useBehaviorTracker } from "@/common/hooks/useBehaviorTracker";
import { getBranchSlug, getSpecialtySlug, getServicePackageSlug, getDoctorSlug } from "@/common/utils/slug";
import RecentlyViewedSection from "./RecentlyViewedSection";
import ClinicalRecommendationsSection from "@/modules/client/home/components/ClinicalRecommendationsSection";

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
  const selected = branchId ? days.filter((day) => String(day.branchId) === String(branchId)) : days;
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
  const { data: pkg, isLoading, isError } = useServicePackageDetail(slug);
  const selectedBranchId = useDirectoryStore((state) => state.selectedBranchId);
  const { trackViewPackage } = useBehaviorTracker();

  const [activeBranchId, setActiveBranchId] = useState<string>("");
  const selectedDoctorId = "";
  const [copied, setCopied] = useState(false);
  const [recommendationReason, setRecommendationReason] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reason = new URLSearchParams(window.location.search).get("reason")?.trim();
    setRecommendationReason(reason || null);
  }, [slug]);

  // Sync selected branch
  useEffect(() => {
    if (pkg?.branches?.length > 0) {
      const match = pkg.branches.find((b: any) => String(b.id) === String(selectedBranchId));
      if (match) {
        setActiveBranchId(String(match.id));
      } else {
        setActiveBranchId(String(pkg.branches[0].id));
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
    return pkg.branches.find((b: any) => String(b.id) === activeBranchId) || pkg.branches[0];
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
        <div className="bg-white p-8 rounded-2xl max-w-md w-full text-center space-y-4 border border-slate-200">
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
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-brand text-white font-semibold text-sm hover:bg-primary-700 transition cursor-pointer shadow-xs"
            >
              Quay lại danh mục dịch vụ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-primary-100 selection:text-primary-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-x-2 gap-y-1 py-5 text-sm text-slate-600">
          <Link href="/" className="hover:text-primary-800 hover:underline">Trang chủ</Link>
          <span aria-hidden="true" className="text-slate-400">/</span>
          <Link href="/dich-vu" className="hover:text-primary-800 hover:underline">Gói khám</Link>
          {pkg.specialty && <>
            <span aria-hidden="true" className="text-slate-400">/</span>
            <Link href={`/dich-vu?specialty=${pkg.specialty.id}`} className="hover:text-primary-800 hover:underline">{pkg.specialty.name}</Link>
          </>}
        </nav>

        <div className="pb-12 pt-4 sm:pt-7 lg:pb-16">
          <article className="min-w-0">
            <header className="grid items-start gap-6 border-b border-slate-200 pb-8 md:grid-cols-[300px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-10">
              <figure className="min-w-0">
                <img
                  key={pkg.id}
                  src={getPackageCoverImage(pkg.name, pkg.specialty?.name, pkg.imageUrl)}
                  alt={`Ảnh minh họa ${pkg.name}`}
                  width={600}
                  height={600}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = "/imgs/package-cover.jpg";
                  }}
                  className="aspect-[16/9] max-h-60 w-full md:aspect-square md:max-h-none rounded-2xl bg-slate-100 object-cover"
                />
                <figcaption className="mt-2 text-xs text-slate-500">Ảnh minh họa gói khám</figcaption>
              </figure>
              <div className="flex min-w-0 flex-col md:min-h-[300px] lg:min-h-[360px]">
              <h1 className="max-w-2xl text-2xl font-semibold leading-tight tracking-tight text-primary-900 sm:text-3xl">{pkg.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-5 text-sm">
                <button type="button" onClick={handleToggleFavorite} aria-pressed={isFavorite}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg text-slate-600 hover:text-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-4">
                  <Heart aria-hidden="true" className={`h-4 w-4 ${isFavorite ? 'fill-primary-700 text-primary-700' : ''}`} />
                  {isFavorite ? "Đã lưu gói khám" : "Lưu gói khám"}
                </button>
                <button type="button" onClick={handleCopyLink}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg text-slate-600 hover:text-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-4">
                  {copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Share2 aria-hidden="true" className="h-4 w-4" />}
                  <span aria-live="polite">{copied ? "Đã sao chép liên kết" : "Chia sẻ"}</span>
                </button>
              </div>

              {pkg.description && <p className="mt-3 max-w-prose whitespace-pre-line text-sm leading-6 text-slate-600">{pkg.description}</p>}
              <section aria-label="Đặt lịch gói khám" className="mt-5 grid gap-5 border-t border-slate-200 pt-5 md:mt-auto">
                <div>
                  <p className="text-sm text-slate-600">Chi phí gói khám</p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight text-primary-900">{formatVND(pkg.price)}</p>
                  <p className="mt-2 text-sm text-slate-600">Thời lượng: {pkg.durationMin ? `${pkg.durationMin} phút` : "Liên hệ cơ sở"}</p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                  <Link href={bookingHref} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-4">
                    Đặt lịch khám <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <p className="text-sm text-slate-600">Hỗ trợ: <a href="tel:19006868" className="font-medium text-primary-800 underline underline-offset-4">1900 6868</a></p>
                </div>
              </section>
              </div>
            </header>

            <section aria-labelledby="package-overview" className="py-7">
              <h2 id="package-overview" className="text-xl font-semibold tracking-tight">Thông tin gói khám</h2>
              <dl className="mt-5 divide-y divide-slate-100 text-sm">
                <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[140px_minmax(0,1fr)]">
                  <dt className="text-slate-500">Chuyên khoa</dt><dd className="font-medium">{pkg.specialty?.name || "Khám đa khoa"}</dd>
                </div>
                <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[140px_minmax(0,1fr)]">
                  <dt className="text-slate-500">Thời lượng</dt><dd className="font-medium">{pkg.durationMin ? `${pkg.durationMin} phút` : "Liên hệ cơ sở để biết thêm"}</dd>
                </div>
                <div className="grid gap-3 py-4 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-slate-500">Cơ sở khám</dt>
                  <dd>
                    {pkg.branches?.length ? (
                      <ul className="space-y-5">
                        {pkg.branches.map((branch: { id: string | number; name: string; address?: string }) => (
                          <li key={branch.id} className="space-y-1 leading-6">
                            <p className="font-medium text-slate-900">{branch.name}</p>
                            {branch.address && <p className="text-slate-600">{branch.address}</p>}
                            <p className="text-slate-600">Lịch tiếp nhận: {getReceptionLabel(pkg.receptionSchedules, String(branch.id))}</p>
                          </li>
                        ))}
                      </ul>
                    ) : <p>Hệ thống VitaCare Clinic</p>}
                  </dd>
                </div>
                {recommendationReason && (
                  <div className="grid gap-2 py-4 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4">
                    <dt className="text-slate-500">Lý do gợi ý</dt>
                    <dd className="whitespace-pre-line leading-6 text-slate-700">{recommendationReason}</dd>
                  </div>
                )}
              </dl>
            </section>

            {Array.isArray(pkg.symptoms) && pkg.symptoms.length > 0 && (
              <section aria-labelledby="package-audience" className="border-t border-slate-200 py-7">
                <h2 id="package-audience" className="text-xl font-semibold tracking-tight">Gói khám phù hợp với ai?</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-slate-600 marker:text-primary-700">
                  {pkg.symptoms.map((symptom: string) => <li key={symptom}>{symptom}</li>)}
                </ul>
              </section>
            )}

            <section aria-labelledby="package-preparation" className="border-t border-slate-200 py-7">
              <h2 id="package-preparation" className="text-xl font-semibold tracking-tight">Lưu ý trước khi khám</h2>
              {pkg.notes && <p className="mt-4 whitespace-pre-line text-base leading-7 text-slate-600">{pkg.notes}</p>}
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6 text-slate-600 marker:text-slate-400">
                <li>Mang theo đơn thuốc, các sản phẩm đang dùng hoặc kết quả khám cũ để bác sĩ đối chiếu.</li>
                <li>Chuẩn bị trước khi khám: tránh trang điểm đậm đối với khám Da liễu/soi da; nhịn ăn sáng đối với xét nghiệm máu.</li>
                <li>Mang theo CCCD/VNeID hoặc thẻ BHYT để làm thủ tục tại quầy tiếp đón.</li>
              </ul>
              <p className="mt-6 text-sm leading-6 text-slate-500">Thông tin gói khám mang tính tham khảo, không thay thế chẩn đoán trực tiếp từ bác sĩ.</p>
            </section>
          </article>


        </div>
      </div>
      <ClinicalRecommendationsSection />
      <RecentlyViewedSection />
    </div>
  );
}
