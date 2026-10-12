"use client";

import Link from "next/link";
import { Star, MapPin } from "lucide-react";
import type { HomepageData } from "@/modules/client/directory/types/directory.types";

interface FacilitiesSectionProps {
  homepage: HomepageData | undefined;
}

export default function FacilitiesSection({ homepage }: FacilitiesSectionProps) {
  const facilities = homepage?.branches.length
    ? homepage.branches.map((branch) => ({
        title: branch.name,
        spec: branch.phoneNumber || "Cơ sở khám chữa bệnh VitaCare",
        addr: branch.address || "Đang cập nhật địa chỉ",
        img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop&q=80",
        tag: branch.code,
        rating: "VitaCare",
      }))
    : [
        {
          title: "Trung tâm Y khoa MedLink Q.1",
          spec: "Sản-Nhi, Nội tổng quát, Răng hàm mặt.",
          addr: "85 Cách Mạng Tháng 8, Quận 1, TP.HCM",
          img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop&q=80",
          tag: "TIÊU CHUẨN JCI",
          rating: "4.9",
        },
        {
          title: "Phòng khám Đa khoa Quốc tế Cầu Giấy",
          spec: "Cơ xương khớp, Thần kinh, Tim mạch.",
          addr: "120 Xuân Thủy, Cầu Giấy, Hà Nội",
          img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&auto=format&fit=crop&q=80",
          tag: "CÔNG NGHỆ CAO",
          rating: "4.8",
        },
        {
          title: "Trung tâm Xét nghiệm Di truyền Đà Nẵng",
          spec: "Sàng lọc dị tật, ADN huyết thống.",
          addr: "15 Lê Lợi, Quận Hải Châu, Đà Nẵng",
          img: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=600&auto=format&fit=crop&q=80",
          tag: "XÉT NGHIỆM NHANH",
          rating: "5.0",
        },
      ];

  return (
    <section className="py-16 bg-slate-50 border-t border-slate-200">
      <div className="container-luxury">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
          <div>
            <span className="text-emerald-700 font-bold tracking-wider text-xs uppercase">
              Mạng lưới tin cậy
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase text-teal-900 tracking-wide">
              Cơ sở y tế nổi bật
            </h2>
          </div>
          <Link
            href="/phong-kham"
            className="border border-emerald-700 text-emerald-700 px-5 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700 hover:text-white transition-colors"
          >
            Xem danh sách cơ sở →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {facilities.map((facility, index) => (
            <div
              key={index}
              className="bg-white rounded-lg border border-slate-200/90 overflow-hidden group hover:border-slate-300 hover:shadow-md transition-all duration-300"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  alt={facility.title}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                  src={facility.img}
                />
                <span className="absolute top-3 left-3 bg-emerald-700 text-white text-[10px] px-2.5 py-1 font-bold rounded shadow-sm uppercase tracking-wider">
                  {facility.tag}
                </span>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 text-xs font-semibold">CƠ SỞ Y TẾ</span>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    <span className="text-sm font-bold text-slate-800">{facility.rating}</span>
                  </div>
                </div>
                <h4 className="font-bold text-lg text-slate-900 leading-tight group-hover:text-emerald-700 transition-colors">
                  {facility.title}
                </h4>
                <p className="text-slate-500 text-sm">{facility.spec}</p>
                <div className="flex items-center gap-2 text-slate-500 text-sm pt-2 border-t border-slate-100">
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="truncate">{facility.addr}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
