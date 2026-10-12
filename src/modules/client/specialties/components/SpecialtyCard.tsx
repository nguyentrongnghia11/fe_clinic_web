"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Stethoscope, ArrowRight } from "lucide-react";
import { Button } from "@/modules/client/common/components/ui";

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

export const SpecialtyCard: React.FC<SpecialtyCardProps> = ({ specialty, index, branchId }) => {
  return (
    <motion.section
      key={specialty.id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm transition hover:border-emerald-500/50 hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
            <Stethoscope className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {specialty.doctorCount ? `${specialty.doctorCount} bác sĩ` : "Đang trực"}
          </span>
        </div>

        <h2 className="mt-4 text-lg sm:text-xl font-bold text-slate-900 transition group-hover:text-emerald-700">
          {specialty.name}
        </h2>

        <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-500">
          {specialty.description || "Khám và tư vấn chuyên sâu cùng đội ngũ bác sĩ chuyên khoa giàu kinh nghiệm."}
        </p>
      </div>

      <div className="mt-5 sm:mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <Link
          href={`/bac-si?specialtyId=${specialty.id}${branchId ? `&branchId=${branchId}` : ""}`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-600 transition group-hover:text-emerald-700 cursor-pointer"
        >
          <span>Xem bác sĩ</span>
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>

        <Button
          href={`/dat-lich?type=specialty&specialtyId=${specialty.id}${branchId ? `&branchId=${branchId}` : ""}`}
          size="sm"
        >
          Đặt lịch ngay
        </Button>
      </div>
    </motion.section>
  );
};
