"use client";

import Link from "next/link";
import {
  YinYang,
  Receipt,
  Calculator,
  Compass,
} from "@phosphor-icons/react";

type Utility = {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  iconWrapClass: string;
};

const UTILITIES: Utility[] = [
  {
    id: "xem-tuoi-xay-nha",
    label: "Xem tuổi xây nhà",
    href: "/tien-ich/xem-tuoi-xay-nha",
    icon: <YinYang className="text-2xl" />,
    iconWrapClass: "bg-cyan-50 text-cyan-500",
  },
  {
    id: "chi-phi-xem-nha",
    label: "Chi phí xem nhà",
    href: "/tien-ich/chi-phi-xem-nha",
    icon: <Receipt className="text-2xl" />,
    iconWrapClass: "bg-orange-50 text-orange-500",
  },
  {
    id: "tinh-lai-suat",
    label: "Tính lãi suất",
    href: "/tien-ich/tinh-lai-suat",
    icon: <Calculator className="text-2xl" />,
    iconWrapClass: "bg-purple-50 text-purple-500",
  },
  {
    id: "tu-van-phong-thuy",
    label: "Tư vấn phong thuỷ",
    href: "/tien-ich/tu-van-phong-thuy",
    icon: <Compass className="text-2xl" />,
    iconWrapClass: "bg-amber-50 text-amber-500",
  },
];

const UtilitiesClient = () => {
  return (
    <section className="bg-neutral-50 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-center text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-primary mb-8 sm:mb-10">
          Hỗ trợ tiện ích
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {UTILITIES.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="flex items-center gap-4 bg-white rounded-2xl border border-neutral-100 shadow-sm px-5 py-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
            >
              <span
                className={`flex items-center justify-center w-12 h-12 rounded-xl shrink-0 ${item.iconWrapClass}`}
              >
                {item.icon}
              </span>
              <span className="font-semibold text-neutral-800 text-sm sm:text-base">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UtilitiesClient;
