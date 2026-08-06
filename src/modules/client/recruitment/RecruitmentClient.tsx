"use client";

import Image from "next/image";
import { FaBriefcase, FaCommentDots, FaPhoneAlt } from "react-icons/fa";
import { RecruitmentHero } from "./components/RecruitmentHero";
import { RecruitmentPositions } from "./components/RecruitmentPositions";
import { RecruitmentFormSection } from "./components/RecruitmentFormSection";
import { RecruitmentStatusLookup } from "./components/RecruitmentStatusLookup";
import BaiVietTuyendung from "./components/BaiVietTuyendung";

const RECRUITER = {
  id: "hoang-thi-diem-ly",
  name: "Hoàng Thị Diễm Ly",
  role: "Chuyên viên Tuyển dụng",
  zalo: "0901 234 567",
  phone: "0901 234 567",
  avatar: "/imgs/tuyen-dung/diem-ly.png",
};

const RecruitmentClient = () => {
  return (
    <div className="min-h-screen w-full bg-cream-gradient">
      <RecruitmentHero />

      <section className="bg-cream-gradient py-12 md:py-16">
        <div className="container-luxury">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <main className="min-w-0">
              <RecruitmentPositions />
            </main>

            <aside className="space-y-6 lg:sticky lg:top-24">
              <div className="mb-2 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
                  <FaBriefcase className="text-lg" />
                </div>
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
                    Liên hệ nhanh
                  </p>
                  <h2 className="text-xl font-bold text-charcoal-900">
                    Nhân sự phụ trách
                  </h2>
                </div>
              </div>

              <article className="group rounded-3xl border border-charcoal-900/10 bg-white/70 p-6 shadow-xl shadow-charcoal-900/10 backdrop-blur-sm transition-all hover:border-gold-500/40 hover:bg-white">
                <div className="flex items-center gap-5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full ring-2 ring-gold-400/40 ring-offset-2 ring-offset-charcoal-800">
                    <Image
                      src={RECRUITER.avatar}
                      alt={RECRUITER.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-semibold text-charcoal-900">
                      {RECRUITER.name}
                    </h3>
                    <p className="truncate text-sm text-charcoal-900/55">
                      {RECRUITER.role}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <a
                    href={`https://zalo.me/${RECRUITER.zalo.replace(/\s/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-blue-800 px-4 py-3 text-base font-medium text-blue-800 transition-colors hover:bg-blue-800/10 hover:text-blue-900"
                  >
                    <FaCommentDots />
                    Zalo
                  </a>
                  <a
                    href={`tel:${RECRUITER.phone.replace(/\s/g, "")}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-blue-800 px-4 py-3 text-base font-medium text-blue-800 transition-colors hover:bg-blue-800/10 hover:text-blue-900"
                  >
                    <FaPhoneAlt />
                    Gọi
                  </a>
                </div>

                <div className="mt-4 space-y-2 text-sm text-charcoal-900/55">
                  <div className="flex items-center gap-2">
                    <span className="text-charcoal-900/40">Zalo:</span>
                    <span className="text-charcoal-900/80">
                      {RECRUITER.zalo}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-charcoal-900/40">SĐT:</span>
                    <span className="text-charcoal-900/80">
                      {RECRUITER.phone}
                    </span>
                  </div>
                </div>
              </article>

              <p className="rounded-2xl border border-charcoal-900/10 bg-white/60 px-5 py-4 text-center text-sm leading-relaxed text-charcoal-900/60">
                Liên hệ trực tiếp để được tư vấn vị trí phù hợp và lịch phỏng
                vấn sớm nhất.
              </p>

              <RecruitmentStatusLookup />
            </aside>
          </div>
        </div>
      </section>

      <RecruitmentFormSection />
      <BaiVietTuyendung />
    </div>
  );
};

export default RecruitmentClient;
