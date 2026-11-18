"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface SpecialtyCardProps {
  specialty: {
    id: number;
    name: string;
    description?: string | null;
    doctorCount?: number;
    [key: string]: any;
  };
  index: number;
  branchId: string;
}

export const SpecialtyCard: React.FC<SpecialtyCardProps> = ({ specialty, branchId }) => {
  const href = `/bac-si?specialtyId=${specialty.id}${branchId ? `&branchId=${branchId}` : ""}`;

  return (
    <Link
      href={href}
      className="group flex flex-col justify-between rounded-xl bg-white p-6 shadow-2xs transition-shadow duration-150 hover:shadow-sm cursor-pointer"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[17px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand">
            {specialty.name}
          </h2>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {specialty.description || "Khám và tư vấn chuyên sâu cùng đội ngũ bác sĩ chuyên khoa."}
        </p>
      </div>

    </Link>
  );
};
