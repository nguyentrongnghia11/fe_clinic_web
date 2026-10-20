"use client";

import React from "react";
import Link from "next/link";
import { getDoctorSlug, getBranchSlug } from "@/common/utils/slug";

const DEFAULT_DOCTOR_AVATARS = [
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1594824813570-889025e11406?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80",
];

export const getDoctorAvatar = (avatarUrl?: string | null, doctorId?: string | number, index: number = 0) => {
  if (avatarUrl && avatarUrl.trim()) return avatarUrl;
  const hash = String(doctorId || index).split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return DEFAULT_DOCTOR_AVATARS[hash % DEFAULT_DOCTOR_AVATARS.length];
};

export const formatDoctorDisplayName = (fullName: string, academicRank?: string | null) => {
  const raw = (fullName || "").trim();
  const cleanName = raw
    .replace(/^(Phó\s+Giáo\s+sư|Giáo\s+sư|Tiến\s+sĩ|Thạc\s+sĩ|Bác\s+sĩ\s+CKII|Bác\s+sĩ\s+CKI|Bác\s+sĩ|PGS\.?\s*TS\.?\s*BS\.?|PGS\.?\s*TS\.?|PGS\.?|GS\.?\s*TS\.?\s*BS\.?|GS\.?\s*TS\.?|GS\.?|TS\.?\s*BS\.?|TS\.?|ThS\.?\s*BS\.?|ThS\.?|BS\.?\s*CKII|BS\.?\s*CKI|BS\.?|CKII|CKI|,\s*|\.\s*|\s+)+/gi, "")
    .trim();

  const rankStr = (academicRank || "").trim();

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

  const prefixMatch = raw.match(/^(Phó\s+Giáo\s+sư|Giáo\s+sư|Tiến\s+sĩ|Thạc\s+sĩ|PGS|GS|TS|ThS|BS|Bác sĩ)/i);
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

interface DoctorCardProps {
  doctor: any;
  idx: number;
  bookingType?: string;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, idx, bookingType }) => {
  const isOnline = bookingType === "online-consultation";
  const specialty = doctor.specialties?.find((item: any) => item.isPrimary)?.specialty ?? doctor.specialties?.[0]?.specialty;
  const branch = doctor.branchAssignments?.find((item: any) => item.isPrimary)?.branch ?? doctor.branchAssignments?.[0]?.branch;
  const displayName = formatDoctorDisplayName(doctor.fullName, doctor.academicRank);
  const avatarSrc = getDoctorAvatar(doctor.avatarUrl, doctor.id, idx);

  return (
    <article className="flex min-h-64 flex-col justify-between border border-slate-200/90 bg-white p-5 rounded-lg shadow-xs transition-all duration-300 hover:border-slate-300 hover:shadow-md group">
      <div>
        <div className="flex gap-4">
          <img
            src={avatarSrc}
            alt={displayName}
            className="h-16 w-16 shrink-0 rounded-full object-cover border border-slate-300 shadow-sm group-hover:scale-105 transition-transform"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#28a745] truncate">
                {specialty?.name ?? "Đa khoa"}
              </p>
              <div className="flex items-center gap-1 text-xs font-bold text-amber-500 shrink-0 bg-amber-50/90 border border-amber-200/80 px-2 py-0.5 rounded-md">
                <span>★</span>
                <span className="text-slate-800">{doctor.ratingAverage?.toFixed(1) ?? "5.0"}</span>
                {doctor.ratingCount > 0 && (
                  <span className="text-[10px] text-slate-400 font-medium">({doctor.ratingCount})</span>
                )}
              </div>
            </div>
            <h2 className="mt-1 text-base font-bold leading-snug group-hover:text-[#218838] transition-colors">
              {displayName}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <span>{branch?.name ?? "VitaCare"}</span>
              <span className="text-slate-300">•</span>
              <span className="font-medium text-slate-600">
                {doctor.experienceYears > 0 ? `${doctor.experienceYears} năm KN` : "Nhiều năm KN"}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {doctor.biography || "Bác sĩ chuyên khoa có kinh nghiệm trong thăm khám và điều trị."}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <p className="text-xs text-slate-500">
          {isOnline ? "Phí tư vấn" : "Phí khám"}{" "}
          <strong className="ml-1 text-sm font-bold text-black">
            {Number(
              (isOnline ? doctor.onlineConsultationFee || doctor.consultationFee : doctor.consultationFee) || 0
            ).toLocaleString("vi-VN")}đ
          </strong>
        </p>
        <Link
          href={`/dat-lich?type=${isOnline ? "online-consultation" : "doctor"}&doctor=${getDoctorSlug(doctor)}${branch ? `&branch=${getBranchSlug(branch)}` : ""}`}
          className="bg-[#28a745] px-4 py-2 text-xs font-bold text-white rounded-lg hover:bg-[#218838] active:bg-[#1e7e34] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28a745] transition-colors shadow-2xs"
        >
          {isOnline ? "Tư vấn ngay" : "Chọn bác sĩ"}
        </Link>
      </div>
    </article>
  );
};
