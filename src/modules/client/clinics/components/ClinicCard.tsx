"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, ArrowRight, Star } from "lucide-react";
import type { Clinic } from "../models/clinic.model";
export type { Clinic };

interface ClinicCardProps {
  clinic: Clinic;
}

export const ClinicCard: React.FC<ClinicCardProps> = ({ clinic }) => {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all duration-300 hover:border-brand hover:shadow-soft-lg">
      <div className="relative h-48 overflow-hidden">
        <img
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          alt={clinic.title}
          src={clinic.img}
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
          <span className="font-bold text-xs text-charcoal-800">{clinic.rating}</span>
        </div>
        <div className="absolute bottom-4 left-4">
          <span className="bg-brand text-white text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg">
            {clinic.type}
          </span>
        </div>
      </div>
      <div className="p-6 flex-grow flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-charcoal-900 group-hover:text-brand transition-colors">
            {clinic.title}
          </h3>
          <div className="space-y-2">
            <div className="flex items-start gap-2.5 text-neutral-500">
              <MapPin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-700" />
              <p className="min-w-0 text-xs leading-relaxed">{clinic.address}</p>
            </div>
            <div className="flex items-center gap-2.5 text-neutral-500">
              <Phone className="h-[18px] w-[18px] shrink-0 text-emerald-700" />
              <p className="text-xs">{clinic.phone}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {clinic.specialties.slice(0, 3).map((spec) => (
              <span key={spec} className="text-[9px] font-bold px-2 py-0.5 bg-neutral-100 text-neutral-500 rounded">
                {spec}
              </span>
            ))}
          </div>
          <Link href={`/dat-lich?clinic=${clinic.id}`} className="text-brand font-bold text-xs flex items-center gap-1 hover:underline">
            Đặt lịch tại đây
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
};
