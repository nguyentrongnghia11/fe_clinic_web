import React from "react";
import PropertyList from "@/modules/client/property/PropertyList";
import ClientLayout from "@/modules/client/common/layouts/ClientLayout";

export const metadata = {
  title: "Danh sách bất động sản sổ đỏ | Môi giới bất động sản sổ đỏ",
  description:
    "Khám phá danh sách bất động sản sổ đỏ đa dạng - đất nền, nhà phố, căn hộ có sổ đỏ rõ ràng, pháp lý minh bạch từ các môi giới uy tín.",
};

const PropertyPage = () => {
  return (
    <ClientLayout>
      <div className="min-h-screen bg-slate-50/50 pb-12">
        {/* Hero Banner Header */}
        <div className="relative overflow-hidden bg-white border-b border-neutral-100 py-10 md:py-14 shadow-sm">
          {/* Decor background glow */}
          <div className="absolute inset-0 -z-10 flex items-center justify-center">
            <div className="h-32 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
          </div>

          <div className="container mx-auto px-4 text-center">
            <div className="mx-auto max-w-3xl space-y-3.5">
              {/* Badge Tag */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-4 py-1.5 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#15803D]"></span>
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-[#15803D]">
                  Pháp lý minh bạch • Sổ đỏ chính chủ
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl font-black tracking-tight text-neutral-900 sm:text-4xl md:text-5xl">
                Danh Sách Bất Động Sản
              </h1>

              {/* Description */}
              <p className="mx-auto max-w-2xl text-sm md:text-base font-medium leading-relaxed text-neutral-500">
                Khám phá danh sách bất động sản đa dạng với nhiều lựa chọn hoàn
                hảo, thông tin chính xác và an toàn tuyệt đối cho giao dịch của
                bạn.
              </p>

              {/* Decorative Line */}
              <div className="pt-1 flex justify-center">
                <div className="h-1 w-12 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Danh sách bất động sản & bộ lọc */}
        <PropertyList />
      </div>
    </ClientLayout>
  );
};

export default PropertyPage;
