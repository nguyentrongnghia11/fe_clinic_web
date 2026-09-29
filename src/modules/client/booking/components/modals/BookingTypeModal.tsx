"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useBookingModalStore } from "../../stores/bookingModal.store";
import {
    Stethoscope,
    UserCheck,
    Video,
    CalendarClock,
    Users,
    Clock,
    X,
    ArrowRight,
    PhoneCall,
} from "lucide-react";

interface BookingOption {
    id: string;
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

const BOOKING_OPTIONS: BookingOption[] = [
    {
        id: "specialty",
        title: "Khám Chuyên Khoa",
        desc: "Hơn 12 chuyên khoa mũi nhọn (Tim mạch, Mắt, Nhi, Da liễu, Tai Mũi Họng...)",
        badge: "Phổ biến",
        badgeColor: "bg-emerald-50 text-emerald-700",
        icon: Stethoscope,
        iconColor: "text-emerald-700 bg-emerald-50",
        image: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=300&q=80",
        href: "/dat-lich?type=specialty",
        ctaText: "Đặt khám ngay",
    },
    {
        id: "doctor",
        title: "Khám Cùng Bác Sĩ",
        desc: "Chủ động chọn bác sĩ CKI - CKII theo học vị, chuyên môn và lịch làm việc",
        badge: "Chuyên gia",
        badgeColor: "bg-blue-50 text-blue-700",
        icon: UserCheck,
        iconColor: "text-blue-700 bg-blue-50",
        image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
        href: "/dat-lich?type=doctor",
        ctaText: "Chọn bác sĩ",
    },
    {
        id: "online",
        title: "Tư Vấn Sức Khỏe Online",
        desc: "Gọi video 1:1 cùng bác sĩ, đọc kết quả xét nghiệm và hướng dẫn điều trị từ xa",
        badge: "24/7 Telehealth",
        badgeColor: "bg-teal-50 text-teal-700",
        icon: Video,
        iconColor: "text-teal-700 bg-teal-50",
        image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=300&q=80",
        href: "/dat-lich?type=online-consultation",
        ctaText: "Tư vấn ngay",
    },
    {
        id: "followup",
        title: "Tái Khám Theo Hẹn",
        desc: "Theo sát hồi phục, quản lý bệnh mãn tính & điều chỉnh đơn thuốc định kỳ",
        badge: "Theo hẹn",
        badgeColor: "bg-rose-50 text-rose-700",
        icon: CalendarClock,
        iconColor: "text-rose-700 bg-rose-50",
        image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=300&q=80",
        href: "/dat-lich?flow=followup",
        ctaText: "Đặt tái khám",
    },
    {
        id: "family",
        title: "Khám Sức Khỏe Gia Đình",
        desc: "Chăm sóc toàn diện cho ông bà, cha mẹ và con nhỏ trên cùng 1 hồ sơ tài khoản",
        badge: "Ưu đãi gói",
        badgeColor: "bg-purple-50 text-purple-700",
        icon: Users,
        iconColor: "text-purple-700 bg-purple-50",
        image: "https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=300&q=80",
        href: "/dat-lich?type=family",
        ctaText: "Xem gói gia đình",
    },
    {
        id: "after-hours",
        title: "Khám Ngoài Giờ Linh Hoạt",
        desc: "Khung giờ 17:30 - 20:30 tiện lợi cho người bận rộn, không lo gián đoạn công việc",
        badge: "17:30 - 20:30",
        badgeColor: "bg-amber-50 text-amber-800",
        icon: Clock,
        iconColor: "text-amber-800 bg-amber-50",
        image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=300&q=80",
        href: "/dat-lich?type=after-hours",
        ctaText: "Đặt ngoài giờ",
    },
];

export default function BookingTypeModal() {
    const { isOpen, closeBookingModal, openFollowupModal } = useBookingModalStore();
    const [mounted, setMounted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
    }, []);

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
        if (opt.id === "followup") {
            openFollowupModal();
            return;
        }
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
                <div className="flex items-start justify-between px-6 pt-6 pb-4 sm:px-8 sm:pt-7 sm:pb-5">
                    <div>
                        <h3
                            id="booking-modal-title"
                            className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight"
                        >
                            Chọn Hình Thức Đặt Lịch Khám
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                            Vui lòng chọn phương thức phù hợp với nhu cầu của bạn để tiếp tục đặt lịch hẹn chu đáo nhất.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={closeBookingModal}
                        aria-label="Đóng bảng chọn"
                        className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 ml-4"
                    >
                        <X className="w-5 h-5 stroke-[2.2]" />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-7 bg-slate-50/70 max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                        {BOOKING_OPTIONS.map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleSelectOption(opt)}
                                className="group relative flex flex-col justify-between p-4 sm:p-4.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-left cursor-pointer"
                            >
                                <div>
                                    {/* Top row: Realistic Image + Badges */}
                                    <div className="flex items-start gap-3.5 mb-2.5">
                                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-100 border border-slate-200/60 shadow-2xs">
                                            <img
                                                src={opt.image}
                                                alt={opt.title}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h4 className="text-sm font-bold text-slate-800 transition-colors mt-1 leading-snug line-clamp-1">
                                                {opt.title}
                                            </h4>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
                                        {opt.desc}
                                    </p>
                                </div>

                                {/* Bottom Action Indicator */}
                                <div className="mt-3.5 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                                    <span>{opt.ctaText}</span>
                                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 transform group-hover:translate-x-1 transition-all" />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="px-6 py-4 sm:px-8 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <PhoneCall className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                            Cần hỗ trợ trực tiếp? Tổng đài tư vấn:{" "}
                            <a
                                href="tel:19002805"
                                className="font-bold text-emerald-700 hover:underline"
                            >
                                1900 2805
                            </a>{" "}
                            (Miễn cước)
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={closeBookingModal}
                        className="px-5 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer self-end sm:self-auto"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
}
