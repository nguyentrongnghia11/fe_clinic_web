"use client";

import Link from "next/link";
import HorizontalCardList from "./HorizontalCardList";
import type { HomepageData } from "@/modules/client/directory/models/directory.model";
import { Button } from "@/modules/client/common/components/ui";
import { getBranchSlug, getDoctorSlug } from "@/common/utils/slug";

interface FeaturedDoctorsSectionProps {
  homepage: HomepageData | undefined;
  selectedBranchId: string;
}

const DEFAULT_DOCTOR_AVATARS = [
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1594824813570-889025e11406?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80",
];

const formatDoctorName = (fullName: string, rank?: string | null) => {
  const raw = (fullName || "").trim();
  const cleanName = raw
    .replace(
      /^(Phó\s+Giáo\s+sư|Giáo\s+sư|Tiến\s+sĩ|Thạc\s+sĩ|Bác\s+sĩ\s+CKII|Bác\s+sĩ\s+CKI|Bác\s+sĩ|PGS\.?\s*TS\.?\s*BS\.?|PGS\.?\s*TS\.?|PGS\.?|GS\.?\s*TS\.?\s*BS\.?|GS\.?\s*TS\.?|GS\.?|TS\.?\s*BS\.?|TS\.?|ThS\.?\s*BS\.?|ThS\.?|BS\.?\s*CKII|BS\.?\s*CKI|BS\.?|CKII|CKI|,\s*|\.\s*|\s+)+/gi,
      ""
    )
    .trim();

  const rankStr = (rank || "").trim();

  if (rankStr) {
    let r = rankStr
      .replace(/Phó\s+Giáo\s+sư/gi, "PGS.")
      .replace(/Giáo\s+sư/gi, "GS.")
      .replace(/Tiến\s+sĩ/gi, "TS.")
      .replace(/Thạc\s+sĩ/gi, "ThS.")
      .replace(/Bác\s+sĩ\s+CKII/gi, "BS. CKII")
      .replace(/Bác\s+sĩ\s+CKI/gi, "BS. CKI")
      .replace(/Bác\s+sĩ/gi, "BS.")
      .replace(/,\s*/g, " ")
      .replace(/\.+/g, ".")
      .replace(/\s+/g, " ")
      .trim();

    if (!/BS\b/i.test(r)) {
      r = `${r} BS.`;
    }
    r = r.replace(/\s*BS\.?$/i, " BS");
    return `${r} ${cleanName}`;
  }

  const prefixMatch = raw.match(
    /^(Phó\s+Giáo\s+sư|Giáo\s+sư|Tiến\s+sĩ|Thạc\s+sĩ|PGS|GS|TS|ThS|BS|Bác sĩ)/i
  );
  if (prefixMatch) {
    let prefix = raw.slice(0, raw.length - cleanName.length).trim();
    prefix = prefix
      .replace(/Phó\s+Giáo\s+sư/gi, "PGS.")
      .replace(/Giáo\s+sư/gi, "GS.")
      .replace(/Tiến\s+sĩ/gi, "TS.")
      .replace(/Thạc\s+sĩ/gi, "ThS.")
      .replace(/Bác\s+sĩ/gi, "BS.")
      .replace(/,\s*/g, " ")
      .replace(/\.+/g, ".")
      .replace(/\s+/g, " ")
      .trim();
    return `${prefix} ${cleanName}`;
  }

  return `BS. ${cleanName}`;
};

export default function FeaturedDoctorsSection({
  homepage,
  selectedBranchId,
}: FeaturedDoctorsSectionProps) {
  const doctors = (homepage?.featuredDoctors ?? []).slice(0, 8);

  if (!doctors.length) return null;

  return (
    <section className="bg-white py-7 sm:py-12 lg:py-16 border-t border-slate-200/80">
      <div className="container-luxury">
        <div className="mb-4 sm:mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Chuyên gia VitaCare
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-teal-900 tracking-wide">
              Đội ngũ bác sĩ nổi bật
            </h2>
          </div>
          <Link
            href="/bac-si"
            className="hidden md:inline-block font-bold text-xs text-emerald-700 hover:underline"
          >
            Xem tất cả bác sĩ →
          </Link>
        </div>
        <HorizontalCardList label="Đội ngũ bác sĩ nổi bật">
          {doctors.map((doctor, idx) => {
            const branchAssignments = doctor.branchAssignments ?? [];
            const branch = branchAssignments.find((item) => item.branch.id === selectedBranchId)?.branch
              ?? branchAssignments.find((item) => item.isPrimary)?.branch
              ?? branchAssignments[0]?.branch;
            const branchSlug = branch ? getBranchSlug(branch) : "";
            const specialty =
              doctor.specialties.find((item) => item.isPrimary)?.specialty ??
              doctor.specialties[0]?.specialty;
            const displayName = formatDoctorName(doctor.fullName, doctor.academicRank);
            const avatarSrc =
              doctor.avatarUrl && doctor.avatarUrl.trim()
                ? doctor.avatarUrl
                : DEFAULT_DOCTOR_AVATARS[idx % DEFAULT_DOCTOR_AVATARS.length];
            const fee =
              Number(doctor.consultationFee) > 0 ? Number(doctor.consultationFee) : 300000;

            return (
              <article
                key={doctor.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200/90 bg-white p-2.5 sm:p-5 shadow-xs transition-all duration-300 hover:border-slate-300 hover:shadow-md group"
              >
                <div>
                  <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-2 sm:gap-4">
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-full object-cover border border-slate-300 shadow-sm group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0 w-full sm:flex-1">
                      <p className="text-[10px] sm:text-xs font-bold uppercase text-emerald-700 truncate">
                        {specialty?.name ?? "Đa khoa"}
                      </p>
                      <h3 className="mt-0.5 sm:mt-1 font-bold text-xs sm:text-base text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug line-clamp-2">
                        {displayName}
                      </h3>
                      <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                        <span>
                          {doctor.experienceYears > 0
                            ? `${doctor.experienceYears} năm kinh nghiệm`
                            : "Nhiều năm kinh nghiệm"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 sm:mt-4 line-clamp-2 text-[11px] sm:text-xs leading-relaxed text-slate-600 text-center sm:text-left">
                    {doctor.biography ||
                      "Bác sĩ chuyên khoa có nhiều năm kinh nghiệm tận tâm trong thăm khám và điều trị."}
                  </p>
                </div>

                <div className="mt-2.5 sm:mt-5 pt-2 sm:pt-3.5 border-t border-slate-100 flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-2.5">
                  <div className="flex items-baseline justify-between sm:flex-col sm:justify-center gap-1 min-w-0">
                    <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium leading-none sm:mb-1 truncate">
                      Giá khám từ
                    </span>
                    <span className="text-xs sm:text-base font-extrabold text-slate-900 leading-none shrink-0">
                      {fee.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  <Button
                    href={`/dat-lich?type=doctor&doctor=${getDoctorSlug(doctor)}${branchSlug ? `&branch=${branchSlug}` : ""}`}
                    variant="primary"
                    className="w-full sm:w-auto justify-center shrink-0 !px-3 py-1.5 sm:!px-5 sm:py-2.5 text-xs sm:text-sm font-bold rounded-lg shadow-sm hover:shadow active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                  >
                    Đặt lịch ngay
                  </Button>
                </div>
              </article>
            );
          })}
        </HorizontalCardList>
        <div className="mt-4 flex justify-center md:hidden">
          <Link
            href="/bac-si"
            className="inline-flex items-center gap-1 font-bold text-xs text-emerald-700 hover:underline cursor-pointer"
          >
            Xem tất cả bác sĩ →
          </Link>
        </div>
      </div>
    </section>
  );
}
