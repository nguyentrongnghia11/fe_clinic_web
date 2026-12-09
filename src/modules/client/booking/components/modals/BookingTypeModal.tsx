"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useBookingModalStore } from "../../stores/bookingModal.store";
import { getBookingMethods } from "../../services/bookingService";
import type { BookingMethodItem } from "../../models/booking.model";
import {
    Stethoscope,
    UserCheck,
    Video,
    CalendarClock,
    Users,
    Clock,
    ShieldCheck,
    X,
    ArrowRight,
    PhoneCall,
    Loader2,
} from "lucide-react";

interface BookingOption {
    id: string;
    code: string;
    title: string;
    desc: string;
    badge: string;
    badgeColor: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    image: string;
    href: string;
    ctaText: string;
}

const METHOD_METAS: Record<string, {
    badge: string;
    badgeColor: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    image: string;
    defaultHref: string;
    ctaText: string;
}> = {
    SPECIALTY_EXAM: {
        badge: "Phổ biến",
        badgeColor: "bg-emerald-50 text-emerald-700",
        icon: Stethoscope,
        iconColor: "text-emerald-700 bg-emerald-50",
        image: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=300&q=80",
        defaultHref: "/dat-lich?type=specialty",
        ctaText: "Đặt khám chuyên khoa",
    },
    CONSULTATION: {
        badge: "Chuyên gia",
        badgeColor: "bg-blue-50 text-blue-700",
        icon: UserCheck,
        iconColor: "text-blue-700 bg-blue-50",
        image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
        defaultHref: "/bac-si",
        ctaText: "Chọn bác sĩ",
    },
    ONLINE_CONSULTATION: {
        badge: "24/7 Telehealth",
        badgeColor: "bg-teal-50 text-teal-700",
        icon: Video,
        iconColor: "text-teal-700 bg-teal-50",
        image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=300&q=80",
        defaultHref: "/bac-si?type=online-consultation",
        ctaText: "Tư vấn ngay",
    },
    FOLLOWUP_EXAM: {
        badge: "Theo hẹn",
        badgeColor: "bg-rose-50 text-rose-700",
        icon: CalendarClock,
        iconColor: "text-rose-700 bg-rose-50",
        image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=300&q=80",
        defaultHref: "/dat-lich?flow=followup",
        ctaText: "Đặt tái khám",
    },
    FAMILY_BOOKING: {
        badge: "Ưu đãi gói",
        badgeColor: "bg-purple-50 text-purple-700",
        icon: Users,
        iconColor: "text-purple-700 bg-purple-50",
        image: "https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=300&q=80",
        defaultHref: "/dat-lich?type=family",
        ctaText: "Xem gói gia đình",
    },
    AFTER_HOURS: {
        badge: "17:00 - 20:30",
        badgeColor: "bg-amber-50 text-amber-800",
        icon: Clock,
        iconColor: "text-amber-800 bg-amber-50",
        image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=300&q=80",
        defaultHref: "/dat-lich?type=after-hours",
        ctaText: "Đặt khám ngoài giờ",
    },
    HEALTH_PACKAGE: {
        badge: "Tiết kiệm",
        badgeColor: "bg-emerald-50 text-emerald-800",
        icon: ShieldCheck,
        iconColor: "text-emerald-800 bg-emerald-50",
        image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=300&q=80",
        defaultHref: "/dich-vu",
        ctaText: "Xem gói khám",
    },
};

const FALLBACK_OPTIONS: BookingOption[] = [
    {
        id: "specialty",
        code: "SPECIALTY_EXAM",
        title: "Khám Chuyên Khoa",
        desc: "Đặt lịch trong giờ hoạt động của phòng khám theo chuyên khoa phù hợp",
        ...METHOD_METAS.SPECIALTY_EXAM,
        href: METHOD_METAS.SPECIALTY_EXAM.defaultHref,
    },
    {
        id: "doctor",
        code: "CONSULTATION",
        title: "Khám Cùng Bác Sĩ",
        desc: "Chủ động chọn bác sĩ CKI - CKII theo học vị, chuyên môn và lịch làm việc",
        ...METHOD_METAS.CONSULTATION,
        href: METHOD_METAS.CONSULTATION.defaultHref,
    },
    {
        id: "online",
        code: "ONLINE_CONSULTATION",
        title: "Tư Vấn Sức Khỏe Online",
        desc: "Gọi video 1:1 cùng bác sĩ, đọc kết quả xét nghiệm và hướng dẫn điều trị từ xa",
        ...METHOD_METAS.ONLINE_CONSULTATION,
        href: METHOD_METAS.ONLINE_CONSULTATION.defaultHref,
    },
    {
        id: "family",
        code: "FAMILY_BOOKING",
        title: "Khám Sức Khỏe Gia Đình",
        desc: "Chăm sóc toàn diện cho ông bà, cha mẹ và con nhỏ trên cùng 1 hồ sơ tài khoản",
        ...METHOD_METAS.FAMILY_BOOKING,
        href: METHOD_METAS.FAMILY_BOOKING.defaultHref,
    },
    {
        id: "after-hours",
        code: "AFTER_HOURS",
        title: "Khám Ngoài Giờ",
        desc: "Khung giờ 17:00 - 20:30 tiện lợi cho người bận rộn",
        ...METHOD_METAS.AFTER_HOURS,
        href: METHOD_METAS.AFTER_HOURS.defaultHref,
    },
];

export default function BookingTypeModal() {
    const { isOpen, closeBookingModal } = useBookingModalStore();
    const [mounted, setMounted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
    }, []);

    // Load danh mục hình thức khám động từ Database qua API
    const { data: dbMethods = [], isLoading, isError } = useQuery({
        queryKey: ["schedules-booking-methods"],
        queryFn: () => getBookingMethods(),
        enabled: isOpen,
        staleTime: 30 * 1000,
    });

    // Map dữ liệu từ DB với metadata giao diện
    const options = useMemo<BookingOption[]>(() => {
        if (isLoading) {
            return FALLBACK_OPTIONS;
        }

        if (isError || !Array.isArray(dbMethods) || dbMethods.length === 0) {
            return FALLBACK_OPTIONS;
        }

        return dbMethods
            .filter((bm: BookingMethodItem) => {
                const codeKey = String(bm.type || bm.code || "").toUpperCase();
                return bm.isEnabled !== false && codeKey !== "FOLLOWUP_EXAM" && codeKey !== "HEALTH_PACKAGE";
            })
            .map((bm: BookingMethodItem) => {
                const rawCode = String(bm.type || bm.code || "").toUpperCase();
                const codeKey = rawCode === "DOCTOR" ? "CONSULTATION" : rawCode;
                const meta = METHOD_METAS[codeKey] || METHOD_METAS.SPECIALTY_EXAM;

                return {
                    id: String(bm.id || bm.bookingMethodId || codeKey.toLowerCase()),
                    code: codeKey,
                    title: codeKey === "SPECIALTY_EXAM"
                        ? "Khám Chuyên Khoa"
                        : codeKey === "AFTER_HOURS"
                            ? "Khám Ngoài Giờ"
                            : bm.displayName || bm.name || "Hình thức khám bệnh",
                    desc: codeKey === "SPECIALTY_EXAM"
                        ? "Đặt lịch trong giờ hoạt động của phòng khám theo chuyên khoa phù hợp"
                        : codeKey === "AFTER_HOURS"
                            ? "Khung giờ 17:00 - 20:30 tiện lợi cho người bận rộn"
                            : bm.description || "Dịch vụ thăm khám sức khỏe chất lượng cao tại VitaCare",
                    badge: meta.badge,
                    badgeColor: meta.badgeColor,
                    icon: meta.icon,
                    iconColor: meta.iconColor,
                    image: meta.image,
                    href: bm.route || meta.defaultHref,
                    ctaText: meta.ctaText,
                };
            });
    }, [dbMethods, isLoading, isError]);

    // Đóng khi nhấn phím Escape và khóa cuộn body khi mở modal
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                closeBookingModal();
            }
        };

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = originalOverflow;
        };
    }, [isOpen, closeBookingModal]);

    if (!mounted || !isOpen) return null;

    const handleSelectOption = (opt: BookingOption) => {
        closeBookingModal();
        router.push(opt.href);
    };

    const modalContent = (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            className="fixed inset-0 z-[10002] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
            {/* Backdrop */}
            <div
                onClick={closeBookingModal}
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto z-10 animate-in fade-in zoom-in-95 duration-200">
                {/* Modal Header */}
                <div className="flex items-start justify-between px-4 pt-4 pb-3 sm:px-8 sm:pt-7 sm:pb-5 border-b border-slate-100 sm:border-0">
                    <div>
                        <h3
                            id="booking-modal-title"
                            className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight"
                        >
                            Chọn Hình Thức Đặt Lịch Khám
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 sm:mt-1.5 leading-relaxed">
                            Chọn phương thức phù hợp để tiếp tục đặt lịch hẹn.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={closeBookingModal}
                        aria-label="Đóng bảng chọn"
                        className="p-1.5 sm:p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 ml-3 sm:ml-4"
                    >
                        <X className="w-5 h-5 stroke-[2.2]" />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-3 sm:p-7 bg-slate-50/70 max-h-[75vh] sm:max-h-[70vh] overflow-y-auto">
                    {isLoading && options.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-500">
                            <Loader2 className="w-8 h-8 animate-spin text-emerald-700 mb-2" />
                            <p className="text-xs">Đang tải danh mục hình thức khám từ phòng khám...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                            {options.map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => handleSelectOption(opt)}
                                    className="group relative flex flex-row items-center gap-3 p-2.5 sm:flex-col sm:items-stretch sm:justify-between sm:gap-0 sm:p-4.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md sm:hover:-translate-y-0.5 transition-all duration-200 text-left cursor-pointer"
                                >
                                    <div className="flex items-center gap-3 min-w-0 flex-1 sm:block">
                                        <div className="sm:flex sm:items-start sm:gap-3.5 sm:mb-2.5 shrink-0">
                                            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden shrink-0 bg-slate-100 border border-slate-200/60 shadow-2xs">
                                                <img
                                                    src={opt.image}
                                                    alt={opt.title}
                                                    className="w-full h-full object-cover"
                                                    loading="lazy"
                                                />
                                            </div>

                                            <div className="hidden sm:block min-w-0 flex-1">
                                                <h4 className="text-sm font-bold text-slate-800 transition-colors mt-1 leading-snug line-clamp-1">
                                                    {opt.title}
                                                </h4>
                                            </div>
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h4 className="sm:hidden text-sm font-bold text-slate-800 leading-snug line-clamp-1">
                                                {opt.title}
                                            </h4>
                                            <p className="text-xs text-slate-500 line-clamp-1 sm:line-clamp-2 leading-relaxed font-normal mt-0.5 sm:mt-0">
                                                {opt.desc}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Mobile right arrow */}
                                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 sm:hidden" />

                                    {/* Desktop Bottom Action Indicator */}
                                    <div className="hidden sm:flex mt-3.5 items-center justify-between text-xs font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                                        <span>{opt.ctaText}</span>
                                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 transform group-hover:translate-x-1 transition-all" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="px-4 py-3 sm:px-8 sm:py-4 bg-white border-t border-slate-100 flex flex-row items-center justify-between gap-2 sm:gap-3">
                    <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-500 min-w-0">
                        <PhoneCall className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                            <span className="hidden sm:inline">Cần hỗ trợ trực tiếp? </span>Tổng đài:{" "}
                            <a
                                href="tel:19002805"
                                className="font-bold text-emerald-700 hover:underline"
                            >
                                1900 2805
                            </a>
                            <span className="hidden sm:inline"> (Miễn cước)</span>
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={closeBookingModal}
                        className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
}
