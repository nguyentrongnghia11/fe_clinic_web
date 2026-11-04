"use client";

import Link from "next/link";
import { MapPin, Phone, Clock } from "lucide-react";
import type { HomepageData } from "@/modules/client/directory/models/directory.model";

interface FacilitiesSectionProps {
  homepage: HomepageData | undefined;
}

export default function FacilitiesSection({ homepage }: FacilitiesSectionProps) {
  const facilities = (homepage?.branches ?? []).filter(branch => branch.isActive !== false).map(branch => ({
    id: branch.id, title: branch.name, phone: branch.phoneNumber || "Đang cập nhật",
    addr: branch.address || "Đang cập nhật địa chỉ phòng khám",
    hours: branch.operatingHours || (branch.openTime && branch.closeTime ? branch.openTime + " - " + branch.closeTime : "Liên hệ cơ sở để biết giờ tiếp nhận"),
    img: branch.imageUrl || "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop&q=80",
  }));

  return (
    <section className="py-16 bg-slate-50 border-t border-slate-200">
      <div className="container-luxury">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
          <div>
            <span className="text-emerald-700 font-bold tracking-wider text-xs uppercase">
              Mạng lưới tin cậy
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Cơ sở y tế nổi bật
            </h2>
            <p className="mt-1 text-xs text-slate-500 max-w-xl">
              Thông tin địa chỉ, thời gian tiếp nhận và liên hệ của các cơ sở VitaCare.
            </p>
          </div>
          <Link
            href="/phong-kham"
            className="border border-emerald-700 text-emerald-700 px-5 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            Xem danh sách cơ sở →
          </Link>
        </div>

        {/* Danh sách cơ sở tiêu chuẩn (Đồng bộ lề với toàn bộ trang) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {facilities.map((facility, index) => (
            <article
              key={index}
              className="bg-white rounded-lg border border-slate-200/90 overflow-hidden group hover:border-slate-300 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Banner Image - Tối ưu chiều cao gọn gàng */}
                <div className="h-32 overflow-hidden relative">
                  <img
                    alt={facility.title}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                    src={facility.img}
                  />
                </div>

                {/* Body Content - Gọn gàng, vừa vặn */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                      Phòng khám đa khoa
                    </span>
                  </div>

                  <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors line-clamp-1">
                    {facility.title}
                  </h3>

                  {/* Thông tin chi tiết */}
                  <div className="space-y-1.5 pt-1.5 border-t border-slate-100 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate">{facility.addr}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate">{facility.hours}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="font-medium text-slate-800">{facility.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
