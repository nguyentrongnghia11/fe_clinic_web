"use client";

import Link from "next/link";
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
  const doctors = (homepage?.featuredDoctors ?? []).slice(0, 4);

  if (!doctors.length) return null;

  return (
    <section className="bg-white py-16">
      <div className="container-luxury">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Chuyên gia VitaCare
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Đội ngũ bác sĩ nổi bật
            </h2>
          </div>
          <Link
            href="/bac-si"
            className="font-bold text-xs text-emerald-700 hover:underline"
          >
            Xem tất cả bác sĩ →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((doctor, idx) => {
            const branch = doctor.branchAssignments.find((item) => item.branch.id === selectedBranchId)?.branch
              ?? doctor.branchAssignments.find((item) => item.isPrimary)?.branch
              ?? doctor.branchAssignments[0]?.branch;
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
                className="flex flex-col justify-between rounded-lg border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-300 hover:border-slate-300 hover:shadow-md group"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-16 w-16 shrink-0 rounded-full object-cover border border-slate-300 shadow-sm group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase text-emerald-700 truncate">
                        {specialty?.name ?? "Đa khoa"}
                      </p>
                      <h3 className="mt-1 font-bold text-sm sm:text-base text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                        {displayName}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 font-medium">
                        <span className="text-amber-500 font-bold">
                          ★ {doctor.ratingAverage.toFixed(1)}
                        </span>
                        <span className="mx-1.5">•</span>
                        <span>
                          {doctor.experienceYears > 0
                            ? `${doctor.experienceYears} năm kinh nghiệm`
                            : "Nhiều năm kinh nghiệm"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {doctor.biography ||
                      "Bác sĩ chuyên khoa có nhiều năm kinh nghiệm tận tâm trong thăm khám và điều trị."}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2.5">
                  <div className="flex flex-col justify-center min-w-0">
                    <span className="text-[11px] text-slate-400 font-medium leading-none mb-1">
                      Giá khám từ
                    </span>
                    <span className="text-sm sm:text-base font-extrabold text-slate-900 leading-none truncate">
                      {fee.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  <Button
                    href={`/dat-lich?type=doctor&doctor=${getDoctorSlug(doctor)}${branchSlug ? `&branch=${branchSlug}` : ""}`}
                    variant="primary"
                    className="shrink-0 px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold rounded-lg shadow-sm hover:shadow active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                  >
                    Đặt lịch ngay
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
