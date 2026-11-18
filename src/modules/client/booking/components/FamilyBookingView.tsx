"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { searchAnalytics } from '@/common/utils/searchAnalytics';
import { useRouter } from "next/navigation";
import {
  Users,
  Calendar,
  Clock,
  Building2,
  Trash2,
  CreditCard,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  Plus,
  Check,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/modules/client/common/components/ui";
import { useHomepageQuery } from "@/modules/client/directory/hooks/useDirectory";
import {
  batchCheckoutBookingAction,
  createPayosPaymentAction,
  simulatePaymentAction,
  getPatientProfilesAction,
  createPatientProfileAction,
  getBookingInitAction,
  getBookingSlotsAction,
  getMyAppointmentsAction,
} from "../actions/booking.actions";
import type { BatchBookingResult, BatchBookingItem, PatientProfile, SpecialtyService, CalculatedSlot, PaymentMethodType, MyAppointment } from "../models/booking.model";

import DocumentCodeScanner from "./modals/DocumentCodeScanner";
import { BookingTimeline } from "./BookingStepper";
import { timeRangesOverlap } from "../utils/bookingHelpers";
import type { ScannedDocument } from "../utils/documentQrParser";
import { parseAndMatchVietnamAddress } from "../utils/vietnamAddressParser";
import VoucherInputSection, { AppliedVoucherState } from "./VoucherInputSection";

const money = (val: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

const formatTime = (timeStr?: string) => {
  if (!timeStr) return "";
  if (timeStr.includes("T")) return timeStr.slice(11, 16);
  return timeStr.slice(0, 5);
};

type MemberSelection = {
  profileId: string;
  specialtyId: string;
  specialtyName?: string;
  serviceId: string;
  bookingMethodCode?: string;
  serviceName?: string;
  servicePrice: number;
  timeSlotString: string;
  timeSlotId: string;
  doctorId: string;
  doctorName?: string;
  doctorSlotId?: string;
  roomName?: string;
  symptomsDescription?: string;
};

export default function FamilyBookingView() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { data: directory } = useHomepageQuery("");

  const branches = useMemo(() => directory?.branches || [], [directory]);
  const specialties = useMemo(() => directory?.specialties || [], [directory]);

  // Stepper state: 1 (Thông tin người khám) | 2 (Xác nhận lịch hẹn) | 3 (Thanh toán)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  const [profiles, setProfiles] = useState<PatientProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [existingAppointments, setExistingAppointments] = useState<MyAppointment[]>([]);

  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [availableDates, setAvailableDates] = useState<string[]>([]);

  const [members, setMembers] = useState<MemberSelection[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("PAYOS");

  const note = "";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Thông tin người đặt lịch
  const [bookerInfo, setBookerInfo] = useState({
    fullName: "",
    relationship: "PARENT",
    phoneNumber: "",
    email: "",
  });
  const [bookerErrors, setBookerErrors] = useState<{ fullName?: string; relationship?: string; phoneNumber?: string }>({});

  useEffect(() => {
    if (user) {
      setBookerInfo((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || "",
        phoneNumber: prev.phoneNumber || user.phoneNumber || user.phone || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);


  // Xử lý khi quét CCCD / BHYT trong Đặt khám gia đình
  const handleFamilyScannedDocument = async (data: ScannedDocument) => {
    setErrorMsg("");


    // 1. Kiểm tra xem hồ sơ này đã có trong danh sách profiles chưa
    const existing = profiles.find((p) => {
      const matchNationalId = data.nationalId && p.nationalId && p.nationalId.trim() === data.nationalId.trim();
      const matchInsurance = data.healthInsuranceNumber && p.healthInsuranceNumber && p.healthInsuranceNumber.trim().toUpperCase() === data.healthInsuranceNumber.trim().toUpperCase();
      return Boolean(matchNationalId || matchInsurance);
    });

    if (existing) {
      if (!members.some((m) => m.profileId === existing.id)) {
        if (members.length >= 5) {
          setErrorMsg("Đặt khám gia đình hỗ trợ tối đa 5 người.");
          return;
        }
        const firstSpec = specialties[0];
        setMembers((prev) => [
          ...prev,
          {
            profileId: existing.id,
            specialtyId: firstSpec ? String(firstSpec.id) : "",
            specialtyName: firstSpec?.name || "",
            serviceId: "",
            serviceName: "",
            servicePrice: 0,
            timeSlotString: "",
            timeSlotId: "",
            doctorId: "",
            doctorName: "",
          },
        ]);
      }
      alert(`Đã nhận diện hồ sơ [${existing.fullName}] có sẵn trong tài khoản và thêm vào danh sách khám!`);
      return;
    }

    // 2. Nếu chưa có hồ sơ -> Tự động tạo hồ sơ người thân từ thông tin quét được
    try {
      const matchAddr = data.address ? parseAndMatchVietnamAddress(data.address) : null;
      const createRes = await createPatientProfileAction({
        fullName: data.fullName || "Người thân",
        dateOfBirth: data.dateOfBirth || "1990-01-01",
        gender: data.gender || "OTHER",
        relationshipToAccount: "OTHER",
        nationalId: data.nationalId,
        healthInsuranceNumber: data.healthInsuranceNumber,
        phoneNumber: "",
        provinceCode: matchAddr?.provinceCode,
        provinceName: matchAddr?.provinceName,
        wardCode: matchAddr?.wardCode,
        wardName: matchAddr?.wardName,
        streetAddress: matchAddr?.streetAddress || data.address,
      });

      if (createRes.success) {
        const newProf = createRes.data;
        setProfiles((prev) => [...prev, newProf]);
        if (members.length < 5) {
          const firstSpec = specialties[0];
          setMembers((prev) => [
            ...prev,
            {
              profileId: newProf.id,
              specialtyId: firstSpec ? String(firstSpec.id) : "",
              specialtyName: firstSpec?.name || "",
              serviceId: "",
              serviceName: "",
              servicePrice: 0,
              timeSlotString: "",
              timeSlotId: "",
              doctorId: "",
              doctorName: "",
            },
          ]);
        }
        alert(`Đã trích xuất thông tin CCCD và thêm hồ sơ [${newProf.fullName}] vào danh sách khám!`);
      } else {
        setErrorMsg(createRes.error || "Không thể tự động tạo hồ sơ từ CCCD.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Đã xảy ra lỗi khi tạo hồ sơ từ CCCD.");
    }

  };


  // Load patient profiles
  useEffect(() => {
    if (!isAuthenticated) return;
    void getPatientProfilesAction().then((res) => {
      if (res.success && Array.isArray(res.data)) {
        setProfiles(res.data);
        if (res.data.length > 0 && members.length === 0) {
          const firstSpec = specialties[0];
          setMembers([
            {
              profileId: res.data[0].id,
              specialtyId: firstSpec ? String(firstSpec.id) : "",
              specialtyName: firstSpec?.name || "",
              serviceId: "",
              serviceName: "",
              servicePrice: 0,
              timeSlotString: "",
              timeSlotId: "",
              doctorId: "",
              doctorName: "",
            },
          ]);
        }
      }
      setLoadingProfiles(false);
    });
  }, [isAuthenticated, specialties]);

  // Load existing active appointments
  useEffect(() => {
    if (isAuthenticated) {
      void getMyAppointmentsAction().then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setExistingAppointments(res.data);
        }
      });
    }
  }, [isAuthenticated]);

  // Set default branch
  useEffect(() => {
    if (branches.length > 0 && !selectedBranchId) {
      setSelectedBranchId(branches[0].id);
    }
  }, [branches, selectedBranchId]);

  // Tải danh sách ngày khám thực tế từ availability BFF
  const firstMemberSpecialtyId = members[0]?.specialtyId;
  const firstMemberServiceId = members[0]?.serviceId;
  const firstMemberMethodCode = members[0]?.bookingMethodCode;
  useEffect(() => {
    let cancelled = false;
    if (!firstMemberSpecialtyId || !firstMemberServiceId || !firstMemberMethodCode || !selectedBranchId) {
      setAvailableDates([]);
      setSelectedDate("");
      return;
    }

    void getBookingSlotsAction({
      branchId: selectedBranchId,
      specialtyId: firstMemberSpecialtyId === 'health-package' ? undefined : firstMemberSpecialtyId,
      servicePackageId: firstMemberServiceId,
      bookingMethodCode: firstMemberMethodCode,
    }).then((res) => {
      if (cancelled) return;
      const dates = res.success && res.data ? res.data.availableDates : [];
      setAvailableDates(dates);
      setSelectedDate((current) => current && dates.includes(current) ? current : dates[0] || "");
    });
    return () => { cancelled = true; };
  }, [firstMemberSpecialtyId, firstMemberServiceId, firstMemberMethodCode, selectedBranchId]);

  // Toggle member selection
  const handleToggleMember = (profileId: string) => {
    setErrorMsg("");
    const exists = members.find((m) => m.profileId === profileId);
    if (exists) {
      if (members.length === 1) {
        setErrorMsg("Vui lòng chọn ít nhất 1 thành viên đi khám.");
        return;
      }
      setMembers(members.filter((m) => m.profileId !== profileId));
    } else {
      if (members.length >= 5) {
        setErrorMsg("Đặt khám gia đình hỗ trợ tối đa 5 người.");
        return;
      }
      const firstSpec = specialties[0];
      setMembers([
        ...members,
        {
          profileId,
          specialtyId: firstSpec ? String(firstSpec.id) : "",
          specialtyName: firstSpec?.name || "",
          serviceId: "",
          serviceName: "",
          servicePrice: 0,
          timeSlotString: "",
          timeSlotId: "",
          doctorId: "",
          doctorName: "",
        },
      ]);
    }
  };

  // Update specific member selection
  const handleUpdateMember = (profileId: string, updates: Partial<MemberSelection>) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.profileId !== profileId) return m;
        return { ...m, ...updates };
      })
    );
  };

  const [appliedVoucher, setAppliedVoucher] = useState<AppliedVoucherState | null>(null);

  // Calculate total amount
  const subtotal = useMemo(() => {
    return members.reduce((sum, m) => sum + Number(m.servicePrice ?? 0), 0);
  }, [members]);
  const serviceFee = 10000;
  const discountAmount = appliedVoucher?.discountAmount || 0;
  const finalTotalAmount = Math.max(0, subtotal + serviceFee - discountAmount);

  // Kiểm tra xung đột / trùng lịch khám real-time
  const memberConflicts = useMemo(() => {
    const conflicts: Record<string, { type: "EXISTING_BOOKING" | "DUPLICATE_PROFILE"; message: string }> = {};
    const activeStatuses = ["HOLD", "CONFIRMED", "CHECKED_IN"];

    members.forEach((m, idx) => {
      const prof = profiles.find((p) => p.id === m.profileId);
      const name = prof?.fullName || `Thành viên ${idx + 1}`;
      const slotId = m.doctorSlotId || m.timeSlotId;

      if (!slotId || slotId.startsWith("slot_")) return;

      // 1. Kiểm tra lịch hẹn đã tồn tại trong DB của bệnh nhân này
      const existingConflict = existingAppointments.find((appt) => {
        if (!activeStatuses.includes(appt.status)) return false;
        const sameProfile = appt.patient?.id === m.profileId;
        const sameSlot = Boolean(appt.scheduleSlotId && appt.scheduleSlotId === slotId);
        const times = m.timeSlotString.match(/\d{2}:\d{2}/g) || [];
        const overlapping = appt.appointmentDate?.slice(0, 10) === selectedDate && timeRangesOverlap(appt.startTime, appt.endTime, times[0], times[1]);
        return sameProfile && (sameSlot || overlapping);
      });

      if (existingConflict) {
        conflicts[m.profileId] = {
          type: "EXISTING_BOOKING",
          message: `${name} đã có lịch khám trong khung giờ này (Mã: ${existingConflict.bookingCode || "Lịch hẹn cũ"}). Vui lòng chọn khung giờ khác.`,
        };
      }
    });

    return conflicts;
  }, [members, profiles, existingAppointments, selectedDate]);

  // Validate before proceeding to Step 2
  const handleProceedToStep2 = () => {
    setErrorMsg("");
    if (members.length === 0) {
      setErrorMsg("Vui lòng chọn ít nhất 1 thành viên đi khám.");
      return;
    }

    for (const m of members) {
      const prof = profiles.find((p) => p.id === m.profileId);
      const name = prof?.fullName || "thành viên";
      if (!m.serviceId) {
        setErrorMsg(`Vui lòng chọn gói khám khả dụng cho ${name}.`);
        return;
      }
      if (!m.specialtyId) {
        setErrorMsg(`Vui lòng chọn chuyên khoa khám cho ${name}.`);
        return;
      }
      const slotId = m.doctorSlotId || m.timeSlotId;
      if (!slotId || slotId.startsWith("slot_")) {
        setErrorMsg(`Vui lòng chọn khung giờ khám khả dụng cho ${name}. Ngày được chọn hiện tại chưa có ca khám trống.`);
        return;
      }
    }

    // Kiểm tra xung đột lịch hẹn real-time
    const conflictList = Object.values(memberConflicts);
    if (conflictList.length > 0) {
      setErrorMsg(conflictList[0].message);
      return;
    }

    // Kiểm tra thông tin người đặt
    const errs: { fullName?: string; relationship?: string; phoneNumber?: string } = {};
    if (!bookerInfo.fullName.trim()) errs.fullName = "Vui lòng nhập họ và tên!";
    if (!bookerInfo.relationship) errs.relationship = "Chọn mối quan hệ";
    if (!bookerInfo.phoneNumber.trim()) errs.phoneNumber = "Vui lòng nhập số điện thoại";

    if (Object.keys(errs).length > 0) {
      setBookerErrors(errs);
      setErrorMsg("Vui lòng điền đầy đủ thông tin người đặt lịch.");
      return;
    }

    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };


  // Helper chuẩn bị danh sách mục đặt khám cho API
  const prepareBookingItems = async (): Promise<BatchBookingItem[]> => {
    return Promise.all(members.map(async (m) => {
      if (!m.bookingMethodCode) throw new Error('Gói khám chưa có hình thức đặt khám hợp lệ. Vui lòng chọn lại gói.')
      const slotId = m.timeSlotId || m.doctorSlotId || "";
      return {
        ...await searchAnalytics.checkoutSource({ packageId: m.serviceId, doctorId: m.doctorId, branchId: selectedBranchId }).catch(() => ({})),
        patientProfileId: m.profileId,
        bookingMethodCode: m.bookingMethodCode,
        ...(m.bookingMethodCode === 'HEALTH_PACKAGE' ? { receptionSlotId: slotId } : { scheduleSlotId: slotId }),
        servicePackageId: m.serviceId,
        symptomsDescription: m.symptomsDescription || note || undefined,
      };
    }));
  };

  const heldOrder = useRef<{ key: string; data: BatchBookingResult } | null>(null);
  const checkoutBusy = useRef(false);
  const resolveFamilyOrder = async () => {
    const key = JSON.stringify([selectedBranchId, selectedDate, members.map(member => [member.profileId, member.serviceId, member.bookingMethodCode, member.doctorSlotId || member.timeSlotId]), note, appliedVoucher?.code]);
    if (heldOrder.current) {
      if (heldOrder.current.key !== key) throw new Error('Bạn đang có đơn gia đình giữ chỗ. Vui lòng hoàn tất hoặc hủy đơn đó trước khi đổi lựa chọn.');
      if (heldOrder.current.data.holdExpiresAt && new Date(heldOrder.current.data.holdExpiresAt).getTime() <= Date.now()) throw new Error('Đã hết thời gian giữ chỗ. Vui lòng đặt lịch lại.');
      return { success: true as const, data: heldOrder.current.data };
    }
    const result = await batchCheckoutBookingAction({ items: await prepareBookingItems(), groupType: 'FAMILY', note: note || undefined, voucherCode: appliedVoucher?.code });
    if (result.success) heldOrder.current = { key, data: result.data };
    return result;
  };

  // Submit batch checkout booking
  const handleSubmitBooking = async () => {
    if (checkoutBusy.current) return;
    checkoutBusy.current = true;
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const batchRes = await resolveFamilyOrder();

      if (!batchRes.success) {
        setErrorMsg(batchRes.error);
        setIsSubmitting(false);
        return;
      }

      const { bookingOrderId } = batchRes.data;

      if (paymentMethod === "COUNTER") {
        router.push(`/thanh-toan/ket-qua?bookingOrderId=${bookingOrderId}`);
        return;
      }

      const payosRes = await createPayosPaymentAction(bookingOrderId, batchRes.data.totalAmount ?? finalTotalAmount, `GIA DINH ${bookingOrderId.slice(0, 8)}`);
      if (!payosRes.success) {
        setErrorMsg(payosRes.error || "Không thể khởi tạo cổng thanh toán PayOS.");
        setIsSubmitting(false);
        return;
      }

      if (payosRes.data.checkoutUrl) {
        window.location.href = payosRes.data.checkoutUrl;
        return;
      }

      throw new Error("PayOS chưa trả về liên kết thanh toán. Vui lòng thử lại.");
    } catch (err: any) {
      setErrorMsg(err?.message || "Đã xảy ra lỗi trong quá trình đặt lịch.");
    } finally {
      checkoutBusy.current = false;
      setIsSubmitting(false);
    }
  };

  // Xử lý giả lập thanh toán Demo
  const handleSimulatePayment = async () => {
    if (checkoutBusy.current) return;
    checkoutBusy.current = true;
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const batchRes = await resolveFamilyOrder();

      if (!batchRes.success) {
        setErrorMsg(batchRes.error);
        setIsSubmitting(false);
        return;
      }

      const { paymentId, bookingOrderId } = batchRes.data;
      const simRes = await simulatePaymentAction(paymentId || bookingOrderId);
      if (!simRes.success) {
        setErrorMsg(simRes.error || "Không thể giả lập thanh toán.");
        setIsSubmitting(false);
        return;
      }

      window.location.assign(`/thanh-toan/ket-qua?bookingOrderId=${bookingOrderId}`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Đã xảy ra lỗi trong quá trình giả lập thanh toán.");
    } finally {
      checkoutBusy.current = false;
      setIsSubmitting(false);
    }
  };


  const selectedBranchName = branches.find((b) => b.id === selectedBranchId)?.name || "Cơ sở phòng khám";

  return (
    <div className="min-h-screen bg-[#f5f8f5] py-4 sm:py-6">
      <div className="mx-auto max-w-7xl px-2 sm:px-4">
        <header className="mx-auto mb-5 max-w-[1000px] px-1 py-1 sm:px-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">Đặt khám gia đình (Nhiều người)</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Cấu hình chuyên khoa, gói khám, bác sĩ cho từng người thân và thanh toán gộp 1 lần
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/5 px-3 py-1 text-xs font-semibold text-primary-700 border border-brand/20">
              <Users className="h-3.5 w-3.5" /> Tối đa 5 người
            </span>
          </div>

          <div>
            <BookingTimeline
              steps={["Thông tin người khám", "Xác nhận lịch hẹn", "Thanh toán"]}
              currentIndex={currentStep - 1}
              onStepClick={(index) => {
                if (index === 0) {
                  setCurrentStep(1);
                } else if (index === 1) {
                  if (currentStep > 2) setCurrentStep(2);
                  else {
                    handleProceedToStep2();
                    return;
                  }
                } else if (currentStep === 2) {
                  setCurrentStep(3);
                } else {
                  return;
                }
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>

        </header>

        <div className="mx-auto max-w-[1000px] overflow-hidden rounded-md border border-slate-200/90 bg-white shadow-2xs">
          <div className="p-3 sm:p-5 space-y-6">
            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 shadow-2xs">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <div>
                  <strong className="font-semibold">Lưu ý: </strong>
                  <span>{errorMsg}</span>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* BƯỚC 1: CẤU HÌNH NGƯỜI KHÁM                                               */}
            {/* ========================================================================= */}
            {currentStep === 1 && (
              <div className="space-y-6">
                {/* 1. Cơ sở phòng khám & Ngày khám */}
                <section className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[11px] font-bold text-slate-700">
                      1
                    </span>
                    Địa điểm & Ngày khám chung
                  </h2>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Cơ sở phòng khám
                      </label>
                      <div className="relative">
                        <select
                          value={selectedBranchId}
                          onChange={(e) => setSelectedBranchId(e.target.value)}
                          className="w-full appearance-none rounded border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-xs sm:text-sm font-medium text-slate-900 focus:border-slate-300 focus:outline-none focus:ring-0"
                        >
                          {branches.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <Building2 className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Ngày khám dự kiến
                      </label>
                      <div className="relative">
                        <select
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full appearance-none rounded border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-xs sm:text-sm font-medium text-slate-900 focus:border-slate-300 focus:outline-none focus:ring-0"
                        >
                          {availableDates.map((d) => (
                            <option key={d} value={d}>
                              {new Date(`${d}T00:00:00`).toLocaleDateString("vi-VN", {
                                weekday: "short",
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })}
                            </option>
                          ))}
                        </select>
                        <Calendar className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. Tích chọn các hồ sơ tham gia khám */}
                <section className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[11px] font-bold text-slate-700">
                        2
                      </span>
                      Chọn người tham gia khám ({members.length}/5)
                    </h2>
                    <div className="flex items-center gap-2">
                      <DocumentCodeScanner onScanned={handleFamilyScannedDocument} />
                      <button
                        type="button"
                        onClick={() => router.push("/profile")}
                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Quản lý hồ sơ
                      </button>
                    </div>
                  </div>


                  {loadingProfiles ? (
                    <div className="flex flex-wrap gap-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="h-24 w-60 animate-pulse rounded bg-slate-100" />
                      ))}
                    </div>
                  ) : profiles.length === 0 ? (
                    <div className="rounded border border-dashed border-slate-200 p-5 text-center">
                      <p className="text-xs font-semibold text-slate-700">Chưa có hồ sơ người thân nào.</p>
                      <button
                        type="button"
                        onClick={() => router.push("/profile")}
                        className="mt-2.5 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-bold text-white hover:bg-primary-700"
                      >
                        Tạo hồ sơ bệnh nhân
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      {profiles.map((prof) => {
                        const isSelected = members.some((m) => m.profileId === prof.id);
                        const isSelf = prof.isMainProfile || prof.relationshipToAccount === "SELF";
                        const initials = prof.fullName.trim().split(/\s+/).slice(-2).map((p) => p[0]).join("").toUpperCase();
                        const age = prof.dateOfBirth
                          ? Math.floor((Date.now() - new Date(prof.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
                          : null;
                        const dob = prof.dateOfBirth
                          ? new Date(prof.dateOfBirth).toLocaleDateString("vi-VN")
                          : "—";
                        const relationLabel = isSelf
                          ? "Bản thân"
                          : prof.relationshipToAccount === "CHILD"
                            ? "Con"
                            : prof.relationshipToAccount === "PARENT"
                              ? "Cha/Mẹ"
                              : prof.relationshipToAccount === "SPOUSE"
                                ? "Vợ/Chồng"
                                : prof.relationshipToAccount || "Người thân";

                        return (
                          <button
                            key={prof.id}
                            type="button"
                            onClick={() => handleToggleMember(prof.id)}
                            className={`relative flex flex-col gap-2 rounded border p-3 text-left transition-all duration-150 w-full sm:w-[250px] ${isSelected
                              ? "border-slate-200 bg-brand/[0.06]"
                              : "border-slate-200 bg-white hover:border-slate-300"
                              }`}
                          >
                            {/* Select indicator */}
                            <span
                              className={`absolute right-3 top-3 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 transition-all ${isSelected ? "border-brand bg-brand text-white" : "border-slate-200 bg-white"
                                }`}
                            >
                              {isSelected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                            </span>

                            {/* Avatar + name row */}
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold leading-none ${isSelf ? "bg-brand text-white" : "bg-primary-100 text-primary-800"
                                  }`}
                              >
                                {initials || "BN"}
                              </span>
                              <div className="min-w-0 pr-4">
                                <p className="truncate text-xs font-bold text-slate-900 leading-tight">{prof.fullName}</p>
                                <span
                                  className={`inline-block rounded px-1.5 py-0.2 text-[9px] font-semibold mt-0.5 ${isSelf ? "bg-brand/10 text-primary-800" : "bg-primary-50 text-primary-700"
                                    }`}
                                >
                                  {relationLabel}
                                </span>
                              </div>
                            </div>

                            {/* Details */}
                            <div className="space-y-0.5 mt-0.5 pl-0.5 text-[10px] text-slate-500 font-medium">
                              <p className="flex items-center gap-1.5">
                                <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
                                <span>{dob}{age !== null ? ` (${age} tuổi)` : ""}</span>
                              </p>
                              {(prof.nationalId || prof.healthInsuranceNumber) && (
                                <p className="flex items-center gap-1.5">
                                  <CreditCard className="h-3 w-3 text-slate-400 shrink-0" />
                                  <span>{prof.nationalId || prof.healthInsuranceNumber}</span>
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 3. Cấu hình theo từng thành viên */}
                <section className="space-y-3 pt-2 border-t border-slate-100">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[11px] font-bold text-slate-700">
                      3
                    </span>
                    Chọn dịch vụ khám cho từng người
                  </h2>

                  <div className="space-y-4">
                    {members.map((m) => {
                      const prof = profiles.find((p) => p.id === m.profileId);
                      return (
                        <MemberRow
                          key={m.profileId}
                          member={m}
                          profile={prof}
                          specialties={specialties}
                          selectedBranchId={selectedBranchId}
                          selectedDate={selectedDate}
                          conflict={memberConflicts[m.profileId]}
                          onUpdate={(updates) => handleUpdateMember(m.profileId, updates)}
                          onRemove={members.length > 1 ? () => handleToggleMember(m.profileId) : undefined}
                        />
                      );
                    })}
                  </div>
                </section>

                {/* 4. Thông tin người đặt lịch (Người liên hệ) */}
                <section className="space-y-3 pt-3 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-sky-600 flex items-center gap-2">
                    Thông tin người đặt
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50/50 p-5">
                    {/* Họ và tên */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Họ và tên (có dấu) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={bookerInfo.fullName}
                        onChange={(e) => {
                          setBookerInfo((prev) => ({ ...prev, fullName: e.target.value }));
                          if (e.target.value.trim()) setBookerErrors((err) => ({ ...err, fullName: undefined }));
                        }}
                        placeholder="Nhập họ và tên người đặt"
                        className={`w-full rounded border px-3.5 py-2.5 text-xs sm:text-sm font-medium outline-none transition ${bookerErrors.fullName
                          ? "border-red-400 bg-red-50/30 text-red-900 focus:border-red-500 ring-1 ring-red-400"
                          : "border-slate-200 bg-white text-slate-900 focus:border-slate-300 focus:ring-0"
                          }`}
                      />
                      {bookerErrors.fullName && (
                        <p className="mt-1 text-[11px] text-red-500 font-medium">{bookerErrors.fullName}</p>
                      )}
                    </div>

                    {/* Quan hệ với người khám */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Quan hệ với người khám <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={bookerInfo.relationship}
                        onChange={(e) => {
                          setBookerInfo((prev) => ({ ...prev, relationship: e.target.value }));
                          if (e.target.value) setBookerErrors((err) => ({ ...err, relationship: undefined }));
                        }}
                        className={`w-full rounded border px-3.5 py-2.5 text-xs sm:text-sm font-medium outline-none transition ${bookerErrors.relationship
                          ? "border-red-400 bg-red-50/30 text-red-900 focus:border-red-500 ring-1 ring-red-400"
                          : "border-slate-200 bg-white text-slate-900 focus:border-slate-300 focus:ring-0"
                          }`}
                      >
                        <option value="">Chọn mối quan hệ</option>
                        <option value="PARENT">Cha / Mẹ</option>
                        <option value="CHILD">Con</option>
                        <option value="SPOUSE">Vợ / Chồng</option>
                        <option value="GUARDIAN">Người giám hộ</option>
                        <option value="FAMILY">Đại diện gia đình</option>
                        <option value="OTHER">Khác</option>
                      </select>
                      {bookerErrors.relationship && (
                        <p className="mt-1 text-[11px] text-red-500 font-medium">{bookerErrors.relationship}</p>
                      )}
                    </div>

                    {/* Số điện thoại */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Số điện thoại <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={bookerInfo.phoneNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 11);
                          setBookerInfo((prev) => ({ ...prev, phoneNumber: val }));
                          if (val.length >= 10) setBookerErrors((err) => ({ ...err, phoneNumber: undefined }));
                        }}
                        placeholder="Nhập số điện thoại người đặt"
                        className={`w-full rounded border px-3.5 py-2.5 text-xs sm:text-sm font-medium outline-none transition ${bookerErrors.phoneNumber
                          ? "border-red-400 bg-red-50/30 text-red-900 focus:border-red-500 ring-1 ring-red-400"
                          : "border-slate-200 bg-white text-slate-900 focus:border-slate-300 focus:ring-0"
                          }`}
                      />
                      {bookerErrors.phoneNumber && (
                        <p className="mt-1 text-[11px] text-red-500 font-medium">{bookerErrors.phoneNumber}</p>
                      )}
                    </div>

                    {/* Địa chỉ Email */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Địa chỉ Email
                      </label>
                      <input
                        type="email"
                        value={bookerInfo.email}
                        onChange={(e) => setBookerInfo((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="Nhập địa chỉ email người đặt"
                        className="w-full rounded border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-900 outline-none transition focus:border-slate-300 focus:ring-0"
                      />
                    </div>
                  </div>
                </section>

                {/* Footer Bar: Tạm tính & Nút tiếp tục */}
                <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Tạm tính ({members.length} người khám)</span>
                    <span className="text-base font-bold text-slate-900">{money(subtotal)}</span>
                  </div>


                  <Button
                    onClick={handleProceedToStep2}
                  >
                    Xác nhận thông tin
                  </Button>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* BƯỚC 2: XÁC NHẬN LỊCH HẸN CHO TỪNG THÀNH VIÊN (GIAO DIỆN TINH GỌN)        */}
            {/* ========================================================================= */}
            {currentStep === 2 && (
              <div className="space-y-6 max-w-4xl mx-auto">
                {/* 1. Thanh thông tin buổi khám tinh gọn */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    <span className="flex items-center gap-1.5 font-bold text-slate-900">
                      <Building2 className="h-4 w-4 text-primary-700 shrink-0" />
                      {selectedBranchName}
                    </span>
                    <span className="text-slate-300 hidden sm:inline">•</span>
                    <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                      <Calendar className="h-4 w-4 text-primary-700 shrink-0" />
                      {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("vi-VN", {
                        weekday: "long",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 text-slate-600 text-xs">
                    <span>
                      Người đặt: <strong className="text-slate-900 font-semibold">{bookerInfo.fullName}</strong> ({bookerInfo.phoneNumber})
                    </span>
                    <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-primary-800">
                      {members.length} người khám
                    </span>
                  </div>
                </div>

                {/* 2. Tiêu đề nhẹ nhàng */}
                <div>
                  <h2 className="text-base font-bold text-slate-900">Chi tiết từng người khám</h2>
                  <p className="mt-0.5 text-xs text-slate-500 font-medium">
                    Vui lòng kiểm tra lại dịch vụ, bác sĩ và khung giờ khám của từng thành viên trước khi thanh toán.
                  </p>
                </div>

                {/* 3. Lưới thẻ ngang thông tin người khám (Thu gọn width vừa vặn) */}
                <div
                  className={`grid gap-5 mx-auto w-full justify-center ${members.length === 1
                    ? "grid-cols-1 max-w-sm"
                    : members.length === 2
                      ? "grid-cols-1 md:grid-cols-2 max-w-2xl"
                      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-4xl"
                    }`}
                >
                  {members.map((m, idx) => {
                    const prof = profiles.find((p) => p.id === m.profileId);
                    const isSelf = prof?.isMainProfile || prof?.relationshipToAccount === "SELF";
                    const age = prof?.dateOfBirth
                      ? Math.floor((Date.now() - new Date(prof.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
                      : null;
                    const dob = prof?.dateOfBirth
                      ? new Date(prof.dateOfBirth).toLocaleDateString("vi-VN")
                      : "—";
                    const relationLabel = isSelf
                      ? "Bản thân"
                      : prof?.relationshipToAccount === "CHILD"
                        ? "Con"
                        : prof?.relationshipToAccount === "PARENT"
                          ? "Cha/Mẹ"
                          : prof?.relationshipToAccount === "SPOUSE"
                            ? "Vợ/Chồng"
                            : prof?.relationshipToAccount || "Người thân";

                    return (
                      <div
                        key={m.profileId}
                        className="rounded border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-slate-300 transition-all"
                      >
                        <div>
                          {/* Tiêu đề Hóa đơn người khám */}
                          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-primary-800 bg-brand/5 px-2 py-0.5 rounded border border-brand/20">
                                #{idx + 1}
                              </span>
                              <h3 className="text-base font-bold text-slate-900 truncate">
                                {prof?.fullName}
                              </h3>
                            </div>
                            <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                              {relationLabel}
                            </span>
                          </div>

                          {/* Danh sách thông tin dọc xuống như hóa đơn */}
                          <dl className="divide-y divide-slate-100 text-xs py-1">
                            <div className="py-2.5 flex items-center justify-between gap-4">
                              <dt className="text-slate-500 font-medium">Ngày sinh / Tuổi</dt>
                              <dd className="text-right font-semibold text-slate-800">
                                {dob} {age !== null ? `(${age} tuổi)` : ""}
                              </dd>
                            </div>

                            {prof?.nationalId && (
                              <div className="py-2.5 flex items-center justify-between gap-4">
                                <dt className="text-slate-500 font-medium">Số CCCD</dt>
                                <dd className="text-right font-semibold text-slate-800">
                                  {prof.nationalId}
                                </dd>
                              </div>
                            )}

                            {prof?.healthInsuranceNumber && (
                              <div className="py-2.5 flex items-center justify-between gap-4">
                                <dt className="text-slate-500 font-medium">Mã thẻ BHYT</dt>
                                <dd className="text-right font-semibold text-slate-800">
                                  {prof.healthInsuranceNumber}
                                </dd>
                              </div>
                            )}

                            <div className="py-2.5 flex items-center justify-between gap-4">
                              <dt className="text-slate-500 font-medium">Chuyên khoa</dt>
                              <dd className="text-right font-semibold text-slate-800">
                                Khoa {m.specialtyName}
                              </dd>
                            </div>

                            <div className="py-2.5 flex items-center justify-between gap-4">
                              <dt className="text-slate-500 font-medium">Bác sĩ / Dịch vụ</dt>
                              <dd className="text-right font-semibold text-slate-900 max-w-[60%]">
                                {m.doctorName || m.serviceName || "Khám theo chuyên khoa"}
                              </dd>
                            </div>

                            <div className="py-2.5 flex items-center justify-between gap-4">
                              <dt className="text-slate-500 font-medium">Khung giờ khám</dt>
                              <dd className="text-right font-bold text-primary-800">
                                {m.timeSlotString || "08:00 – 11:30"}
                              </dd>
                            </div>

                            <div className="py-2.5 flex items-center justify-between gap-4">
                              <dt className="text-slate-500 font-medium">Phòng khám</dt>
                              <dd className="text-right font-medium text-slate-700">
                                {m.roomName || "Phòng khám sàng lọc"}
                              </dd>
                            </div>

                            {m.symptomsDescription && (
                              <div className="py-2.5 flex items-start justify-between gap-4">
                                <dt className="text-slate-500 font-medium shrink-0">Lý do khám</dt>
                                <dd className="text-right font-medium text-slate-800 italic">
                                  {m.symptomsDescription}
                                </dd>
                              </div>
                            )}
                          </dl>
                        </div>

                        {/* Chân hóa đơn: Tiền khám */}
                        <div className="mt-2 pt-3.5 border-t border-dashed border-slate-200 flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Tiền khám</span>
                          <span className="text-base font-extrabold text-primary-700">
                            {money(m.servicePrice || 300000)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Khối Voucher & Chi phí chi tiết */}
                <div className="mt-5 grid gap-4 md:grid-cols-2 items-start">
                  <div className="rounded border border-slate-200 bg-white p-4">
                    <VoucherInputSection
                      subtotal={subtotal}
                      appliedVoucher={appliedVoucher}
                      onApplyVoucher={setAppliedVoucher}
                    />
                  </div>

                  <div className="rounded border border-slate-200 bg-slate-50/70 p-4 space-y-2 text-xs">
                    <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] pb-1 border-b border-slate-100">
                      Bảng tổng kết chi phí
                    </h4>
                    <div className="flex justify-between text-slate-600">
                      <span>Tiền khám ({members.length} người):</span>
                      <span className="font-semibold text-slate-900">{money(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Phí tiện ích dịch vụ:</span>
                      <span className="font-semibold text-slate-900">{money(serviceFee)}</span>
                    </div>
                    <p className="text-[10px] text-primary-700 font-medium">
                      * Ưu đãi: Chỉ thu 1 lần phí tiện ích cho toàn bộ các thành viên trong đơn khám gia đình.
                    </p>
                    {appliedVoucher && appliedVoucher.discountAmount > 0 && (
                      <div className="flex justify-between text-primary-800 font-medium pt-1 border-t border-dashed border-slate-200">
                        <span>Mã ưu đãi ({appliedVoucher.code}):</span>
                        <span className="font-bold">-{money(appliedVoucher.discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-baseline pt-2 border-t border-slate-100 text-slate-900 font-bold text-sm">
                      <span>Tổng cộng thanh toán:</span>
                      <span className="text-base text-primary-800 font-black">{money(finalTotalAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* 4. Footer Bar Bước 2 tinh tế */}
                <div className="border-t border-slate-100 bg-white pt-4 flex flex-wrap items-center justify-between gap-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCurrentStep(1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    leftIcon={<ChevronLeft className="h-4 w-4" />}
                  >
                    Chỉnh sửa thông tin
                  </Button>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 block">Tổng cộng ({members.length} người)</span>
                      <span className="text-lg font-black text-primary-700">{money(finalTotalAmount)}</span>
                    </div>

                    <Button
                      onClick={() => {
                        setCurrentStep(3);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Thanh toán
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* BƯỚC 3: THANH TOÁN (PAYOS VIETQR / TẠI QUẦY)                              */}
            {/* ========================================================================= */}
            {currentStep === 3 && (
              <div>
                <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1fr_320px]">
                  {/* CỘT TRÁI: Chọn phương thức thanh toán */}
                  <section className="flex min-h-[430px] flex-col rounded-lg border border-slate-200 bg-white p-7 sm:p-10">
                    <div className="flex-1">
                      <h2 className="text-lg font-semibold text-slate-950">Chọn phương thức thanh toán</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Thanh toán trực tuyến 24/7 an toàn qua cổng VietQR PayOS bằng mọi ứng dụng ngân hàng & ví điện tử.
                      </p>

                      <div className="mt-6 grid gap-3 sm:grid-cols-1">
                        {[
                          {
                            value: "PAYOS" as PaymentMethodType,
                            label: "Chuyển khoản VietQR",
                            description: "Quét mã QR tự động xác nhận qua mọi ứng dụng ngân hàng & ví điện tử",
                            badge: "Khuyên dùng",
                            badgeColor: "bg-brand/5 text-primary-700 border-brand/20",
                            activeClass: "border-slate-200 bg-brand/[0.06]",
                            checkClass: "border-brand bg-brand text-white",
                          },
                        ].map((opt) => {
                          const isSelected = paymentMethod === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setPaymentMethod(opt.value)}
                              className={`flex items-center gap-4 rounded border p-4 text-left transition cursor-pointer ${isSelected
                                ? opt.activeClass
                                : "border-slate-200 bg-white hover:border-slate-200"
                                }`}
                            >
                              <div className="h-11 w-24 shrink-0 rounded-md bg-white border border-slate-200 shadow-2xs px-2 py-1 flex items-center justify-center">
                                <img
                                  src="/imgs/vietqr-logo.svg"
                                  alt="VietQR Logo"
                                  className="w-full h-full object-contain"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-bold text-slate-900">{opt.label}</span>
                                  {opt.badge && (
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${opt.badgeColor}`}>
                                      {opt.badge}
                                    </span>
                                  )}
                                </div>
                                <span className="mt-1 block text-xs leading-4 text-slate-500">{opt.description}</span>
                              </div>

                              <div
                                className={`grid h-5 w-5 place-items-center rounded-full border-2 ${isSelected
                                  ? opt.checkClass
                                  : "border-slate-200 bg-white"
                                  }`}
                              >
                                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>


                    <p className="mt-7 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
                      Lịch khám được giữ tối đa 10 phút sau khi tạo yêu cầu thanh toán.
                    </p>
                  </section>

                  {/* CỘT PHẢI: Chi tiết lịch hẹn & Hướng dẫn thanh toán */}
                  <aside className="space-y-4">
                    <section className="rounded-lg border border-slate-200 bg-white p-5">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <h2 className="font-semibold text-slate-950">Chi tiết lịch hẹn</h2>
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentStep(2);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          Sửa
                        </button>
                      </div>

                      <dl className="mt-4 space-y-4 text-sm">
                        <div className="flex justify-between gap-4">
                          <dt className="text-slate-500">Dịch vụ</dt>
                          <dd className="max-w-[170px] text-right font-medium">
                            {members.length === 1
                              ? members[0].serviceName || `Khám ${members[0].specialtyName}`
                              : `Khám gia đình (${members.length} người)`}
                          </dd>
                        </div>

                        <div className="flex justify-between gap-4">
                          <dt className="text-slate-500">Thời gian</dt>
                          <dd className="text-right font-medium">
                            {members[0]?.timeSlotString || "08:00–11:30"}
                            <span className="block text-xs font-normal text-slate-400">
                              {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("vi-VN", {
                                weekday: "short",
                                day: "2-digit",
                                month: "2-digit",
                              })}
                            </span>
                          </dd>
                        </div>

                        <div className="flex justify-between gap-4">
                          <dt className="text-slate-500">Người bệnh</dt>
                          <dd className="max-w-[170px] text-right font-medium">
                            {profiles
                              .filter((p) => members.some((m) => m.profileId === p.id))
                              .map((p) => p.fullName)
                              .join(", ")}
                          </dd>
                        </div>

                        <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
                          <dt className="text-slate-500">Tiền khám</dt>
                          <dd className="text-right font-medium text-slate-900">{money(subtotal)}</dd>
                        </div>

                        <div className="flex justify-between gap-4">
                          <dt className="text-slate-500">Phí tiện ích (Đơn nhóm)</dt>
                          <dd className="text-right font-medium text-slate-900">{money(serviceFee)}</dd>
                        </div>

                        {appliedVoucher && appliedVoucher.discountAmount > 0 && (
                          <div className="flex justify-between gap-4 text-primary-800">
                            <dt className="font-medium">Mã ưu đãi ({appliedVoucher.code})</dt>
                            <dd className="font-bold text-right">-{money(appliedVoucher.discountAmount)}</dd>
                          </div>
                        )}

                        <div className="flex items-end justify-between border-t border-slate-100 pt-3">
                          <dt className="font-semibold text-slate-900">Tổng cộng</dt>
                          <dd className="text-lg font-bold text-primary-700">{money(finalTotalAmount)}</dd>
                        </div>
                      </dl>
                    </section>

                    <section className="rounded-lg border border-brand/20 bg-brand/5 p-5">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-primary-800">
                        Hướng dẫn thanh toán
                      </h2>
                      <ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-5 text-slate-600">
                        <li>Nhấn “Tiến hành thanh toán”.</li>
                        <li>Quét mã VietQR trên cổng PayOS hoặc ứng dụng ngân hàng.</li>
                        <li>Hệ thống tự động xác nhận và phát hành phiếu khám.</li>
                      </ol>
                    </section>
                  </aside>
                </div>

                {/* Footer Action Buttons Bước 3 */}
                <footer className="mt-6 flex items-center justify-between border-t border-slate-100 bg-white pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentStep(2);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 inline-flex items-center gap-1.5"
                  >
                    <ChevronLeft className="h-4 w-4" /> Quay lại xác nhận
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting || members.length === 0}
                      onClick={handleSimulatePayment}
                      className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-[0.99] disabled:opacity-50"
                    >
                      {isSubmitting ? "Đang xử lý..." : "⚡ Thanh toán Demo"}
                    </button>

                    <Button
                      disabled={isSubmitting || members.length === 0}
                      onClick={handleSubmitBooking}
                      isLoading={isSubmitting}
                      className="px-7 py-2.5"
                    >
                      {paymentMethod === "COUNTER"
                        ? "Xác nhận & Thanh toán tại quầy →"
                        : "Thanh toán"}
                    </Button>

                  </div>
                </footer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================================
// COMPONENT CHO TỪNG HÀNG THÀNH VIÊN: Layout 2 cột rộng rãi, input to rõ ràng, lọc bác sĩ chính xác
// =========================================================================================
function MemberRow({
  member,
  profile,
  specialties,
  selectedBranchId,
  selectedDate,
  conflict,
  onUpdate,
  onRemove,
}: {
  member: MemberSelection;
  profile?: PatientProfile;
  specialties: Array<{ id: number | string; name: string }>;
  selectedBranchId: string;
  selectedDate: string;
  conflict?: { type: string; message: string };
  onUpdate: (updates: Partial<MemberSelection>) => void;
  onRemove?: () => void;
}) {
  const isMain = profile?.isMainProfile || profile?.relationshipToAccount === "SELF";

  // Local state for services of this specialty
  const [services, setServices] = useState<SpecialtyService[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);

  // Local state for slots of this service
  const [slots, setSlots] = useState<CalculatedSlot[]>([]);
  const [slotError, setSlotError] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);

  const selectedSlot = slots.find((slot) => `${slot.startTime}–${slot.endTime}` === member.timeSlotString);
  const memberDoctors = selectedSlot?.doctors.filter((doctor) => doctor.remainingSlots > 0) || [];

  // Dịch vụ phải tồn tại trong danh mục của chuyên khoa và chi nhánh.
  useEffect(() => {
    let cancelled = false;
    setServices([]);
    if (!member.specialtyId || !selectedBranchId) {
      setLoadingServices(false);
      return;
    }
    setLoadingServices(true);
    void getBookingInitAction({
      flow: member.specialtyId === 'health-package' ? 'health-package' : 'specialty',
      branchId: selectedBranchId,
      specialtyId: member.specialtyId === 'health-package' ? undefined : member.specialtyId,
    }).then((res) => {
      if (cancelled) return;
      setLoadingServices(false);
      const availableServices: SpecialtyService[] = !res.success ? [] : member.specialtyId === 'health-package'
        ? (res.data.healthPackages || []).map(pkg => ({ ...pkg, price: Number(pkg.price), durationMin: 30, specialtyId: 0, bookingMethod: pkg.bookingMethod || { id: '', code: 'HEALTH_PACKAGE', name: 'Gói tổng quát' } }))
        : res.data.services || [];
      setServices(availableServices);
      const selectedService = availableServices.find((service) => service.id === member.serviceId);
      if (!selectedService || selectedService.bookingMethod?.code !== member.bookingMethodCode) {
        const first = selectedService || availableServices[0];
        onUpdate({
          serviceId: first?.id || "",
          bookingMethodCode: first?.bookingMethod?.code,
          serviceName: first?.name || "",
          servicePrice: Number(first?.price) || 0,
          timeSlotId: "",
          timeSlotString: "",
          doctorSlotId: "",
          doctorId: "",
          doctorName: "",
          roomName: "",
        });
      }
    });
    return () => { cancelled = true; };
  }, [member.specialtyId, selectedBranchId]);

  // API trả mỗi khung giờ một nhóm, kèm các bác sĩ và slot thực tế.
  useEffect(() => {
    let cancelled = false;
    setSlots([]);
    setSlotError("");
    onUpdate({ timeSlotId: "", doctorSlotId: "", timeSlotString: "", doctorId: "", doctorName: "", roomName: "" });
    if (!member.serviceId || !member.bookingMethodCode || !member.specialtyId || !selectedBranchId || !selectedDate) {
      setLoadingSlots(false);
      return;
    }
    setLoadingSlots(true);
    void getBookingSlotsAction({
      branchId: selectedBranchId,
      specialtyId: member.specialtyId === 'health-package' ? undefined : member.specialtyId,
      servicePackageId: member.serviceId,
      bookingMethodCode: member.bookingMethodCode,
      date: selectedDate,
    }).then((res) => {
      if (cancelled) return;
      setLoadingSlots(false);
      const loadedSlots = res.success ? res.data.slots : [];
      setSlots(loadedSlots);
      if (!res.success) setSlotError(res.error);
      const first = loadedSlots.find((slot) => !slot.isFull && (!!slot.receptionSlotId || slot.doctors.some((doctor) => doctor.remainingSlots > 0)));
      const assignedDoctor = first?.doctors.find((doctor) => doctor.remainingSlots > 0);
      onUpdate({
        timeSlotId: first?.receptionSlotId || assignedDoctor?.slotId || "",
        doctorSlotId: assignedDoctor?.slotId || "",
        timeSlotString: first ? `${first.startTime}–${first.endTime}` : "",
        doctorId: "",
        doctorName: "",
        roomName: assignedDoctor?.roomName || "",
      });
    });
    return () => { cancelled = true; };
  }, [member.serviceId, member.bookingMethodCode, member.specialtyId, selectedDate, selectedBranchId]);

  // Event Handlers
  const handleSelectSpecialty = (specId: string) => {
    const spec = specialties.find((s) => String(s.id) === specId);
    onUpdate({
      specialtyId: specId,
      specialtyName: specId === 'health-package' ? 'Gói tổng quát' : spec?.name || "",
      serviceId: "",
      serviceName: "",
      servicePrice: 0,
      timeSlotId: "",
      timeSlotString: "",
      doctorId: "",
      doctorName: "",
      doctorSlotId: "",
    });
  };

  const handleSelectService = (svcId: string) => {
    const svc = services.find((s) => s.id === svcId);
    onUpdate({
      serviceId: svcId,
      bookingMethodCode: svc?.bookingMethod?.code,
      serviceName: svc?.name || "",
      servicePrice: Number(svc?.price) || 0,
      timeSlotId: "",
      timeSlotString: "",
      doctorId: "",
      doctorName: "",
      doctorSlotId: "",
    });
  };

  const handleSelectSlot = (time: string) => {
    const slot = slots.find((item) => `${item.startTime}–${item.endTime}` === time);
    if (slot?.receptionSlotId && !slot.isFull) {
      onUpdate({ timeSlotId: slot.receptionSlotId, timeSlotString: time, doctorSlotId: '', doctorId: '', doctorName: '', roomName: '' });
      return;
    }
    const availableDoctors = slot?.doctors.filter((doctor) => doctor.remainingSlots > 0) || [];
    const preferred = availableDoctors.find((doctor) => doctor.doctorId === member.doctorId);
    const assignedDoctor = preferred || availableDoctors[0];
    onUpdate({
      timeSlotId: assignedDoctor?.slotId || "",
      timeSlotString: assignedDoctor ? time : "",
      doctorSlotId: assignedDoctor?.slotId || "",
      doctorId: preferred?.doctorId || "",
      doctorName: preferred?.doctorName || "",
      roomName: assignedDoctor?.roomName || "",
    });
  };

  const handleSelectDoctor = (doctorId: string) => {
    const assignedDoctor = doctorId
      ? memberDoctors.find((doctor) => doctor.doctorId === doctorId)
      : memberDoctors[0];
    if (!assignedDoctor) return;
    onUpdate({
      doctorId,
      doctorName: doctorId ? assignedDoctor.doctorName : "",
      timeSlotId: assignedDoctor.slotId,
      doctorSlotId: assignedDoctor.slotId,
      roomName: assignedDoctor.roomName || "",
    });
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5 transition-all space-y-3.5">
      {/* Header hồ sơ */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-900">{profile?.fullName}</span>
          <span className="ml-1 rounded bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
            {isMain ? "Bản thân" : profile?.relationshipToAccount || "Người thân"}
          </span>
        </div>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-slate-400 hover:text-red-600 transition-colors p-1 rounded-md hover:bg-red-50"
            title="Xóa người khám"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* 4 DROPDOWNS NẰM NGANG TRÊN 1 HÀNG (LG:GRID-COLS-4) */}
      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. CHUYÊN KHOA KHÁM */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            1. Chuyên khoa khám
          </label>
          <div className="relative">
            <select
              value={member.specialtyId || ""}
              onChange={(e) => handleSelectSpecialty(e.target.value)}
              className="w-full appearance-none rounded border border-slate-200 bg-white py-2 pl-2.5 pr-7 text-xs font-semibold text-slate-900 focus:border-slate-300 focus:outline-none focus:ring-0"
            >
              <option value="">-- Chọn chuyên khoa --</option>
              <option value="health-package">Gói khám tổng quát</option>
              {specialties.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>

        {/* 2. GÓI KHÁM CỦA CHUYÊN KHOA ĐÃ CHỌN */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            2. Gói khám ({services.length} gói)
          </label>
          <div className="relative">
            <select
              value={member.serviceId || ""}
              disabled={!member.specialtyId || loadingServices}
              onChange={(e) => handleSelectService(e.target.value)}
              className="w-full appearance-none rounded border border-slate-200 bg-white py-2 pl-2.5 pr-7 text-xs font-medium text-slate-900 focus:border-slate-300 focus:outline-none focus:ring-0 disabled:bg-slate-100 disabled:text-slate-400"
            >
              {loadingServices ? (
                <option value="">Đang tải gói khám...</option>
              ) : services.length === 0 ? (
                <option value="">-- Chưa có gói khám khả dụng --</option>
              ) : (
                services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.name} — {money(Number(svc.price) || 0)}
                  </option>
                ))
              )}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>


        {/* 3. KHUNG GIỜ KHÁM */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            3. Khung giờ ({slots.length} khung giờ)
          </label>
          <div className="relative">
            <select
              value={member.timeSlotString || ""}
              disabled={!member.serviceId || !selectedDate || loadingSlots}
              onChange={(e) => handleSelectSlot(e.target.value)}
              className="w-full appearance-none rounded border border-slate-200 bg-white py-2 pl-2.5 pr-7 text-xs font-medium text-slate-900 focus:border-slate-300 focus:outline-none focus:ring-0 disabled:bg-slate-100 disabled:text-slate-400"
            >
              {loadingSlots ? (
                <option value="">Đang tải khung giờ...</option>
              ) : slots.length === 0 ? (
                <option value="">-- Chưa có ca khám trống --</option>
              ) : (
                <>
                  <option value="">-- Chọn khung giờ khám --</option>
                  {slots.map((s) => {
                    const st = formatTime(s.startTime);
                    const et = formatTime(s.endTime);
                    return (
                      <option key={`${s.startTime}–${s.endTime}`} value={`${s.startTime}–${s.endTime}`} disabled={s.isFull}>
                        {st}–{et}{s.isFull ? " (Hết chỗ)" : ""}
                      </option>
                    );
                  })}
                </>
              )}
            </select>
            <Clock className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>

        {/* 4. BÁC SĨ PHỤ TRÁCH */}
        {member.bookingMethodCode !== 'HEALTH_PACKAGE' ? <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            4. Bác sĩ phụ trách ({memberDoctors.length} BS)
          </label>
          <div className="relative">
            <select
              value={member.doctorId || ""}
              disabled={!selectedSlot || loadingSlots || memberDoctors.length === 0}
              onChange={(e) => handleSelectDoctor(e.target.value)}
              className="w-full appearance-none rounded border border-slate-200 bg-white py-2 pl-2.5 pr-7 text-xs font-medium text-slate-900 focus:border-slate-300 focus:outline-none focus:ring-0 disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">Bác sĩ do phòng khám phân công</option>
              {memberDoctors.map((doc) => (
                <option key={doc.slotId} value={doc.doctorId}>
                  {doc.doctorName} (Còn {doc.remainingSlots} chỗ)
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>
        : <p className="text-xs leading-5 text-slate-600">Giờ tiếp nhận gói khám. Nhân viên sẽ hướng dẫn khi bạn đến; không cấp bác sĩ, phòng hoặc số thứ tự trước.</p>}
      </div>

      {slotError && <p role="alert" className="text-xs text-rose-700">{slotError}</p>}

      {conflict && (
        <div className="flex items-center gap-2 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 animate-fadeIn shadow-2xs">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{conflict.message}</span>
        </div>
      )}
    </div>
  );
}
