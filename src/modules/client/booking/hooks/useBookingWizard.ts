"use client"

import { useState, useMemo, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { syncAiPendingBookingOnWizard } from "@/modules/client/ai-assistant/utils/aiBookingHandoff"
import { useBookingInitQuery } from "./useBookingQueries"
import { useBookingSelection } from "./useBookingSelection"
import { useBookingSchedule } from "./useBookingSchedule"
import { usePatientProfiles } from "./usePatientProfiles"
import { useBookingPayment } from "./useBookingPayment"
import { isAuthenticationError, parseBookingFlow } from "../utils/bookingHelpers"

export function useBookingWizard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, logout } = useAuth()
  const [step, setStep] = useState(1)
  const [error, setError] = useState("")

  const handleActionError = (message: string) => {
    if (isAuthenticationError(message)) {
      setError("")
      logout()
      return
    }
    setError(message)
  }

  // 1. Data queries từ BFF / Facade Booking API (Single Source of Truth)
  const urlFlow = searchParams.get("flow") || searchParams.get("type")
  const rawDoctorParam = searchParams.get("doctor") || searchParams.get("doctorId")
  const rawBranchParam = searchParams.get("branch") || searchParams.get("branchId") || undefined
  const rawSpecialtyParam = searchParams.get("specialty") || searchParams.get("specialtyId") || undefined
  const rawServiceParam = searchParams.get("service") || searchParams.get("serviceId") || undefined
  const rawPackageParam = searchParams.get("package") || searchParams.get("packageId") || undefined

  useEffect(() => {
    const urlIds = [rawServiceParam, rawPackageParam, rawDoctorParam].filter((value): value is string => Boolean(value))
    syncAiPendingBookingOnWizard(urlIds)
  }, [rawServiceParam, rawPackageParam, rawDoctorParam])

  const { data: bookingInit, isLoading: loadingBookingInit } = useBookingInitQuery({
    flow: (!urlFlow && !rawDoctorParam) || urlFlow === "all" ? "all" : parseBookingFlow(urlFlow, rawDoctorParam),
    branchId: rawBranchParam,
    specialtyId: rawSpecialtyParam,
  })

  const directory = useMemo(() => ({
    branches: bookingInit?.branches || [],
    specialties: bookingInit?.specialties || [],
    bookingMethods: bookingInit?.bookingMethods || [],
    selectedBranch: bookingInit?.selectedBranch || null,
  }), [bookingInit])

  const healthPackages = bookingInit?.healthPackages || []
  const doctors = bookingInit?.doctors || []

  // 2. Selection hook: Tự động phân giải URL, đồng bộ luồng khám và quản lý trạng thái chọn
  const selection = useBookingSelection({
    directory,
    doctors,
    healthPackages,
    services: bookingInit?.services || [],
    setError,
  })

  const {
    bookingFlow,
    isFollowupMode,
    followupDiagnosis,
    followupLastVisitDate,
    flowConfig,
    choosesDoctor,
    isDoctorShiftBooking,
    isHealthPackage,
    steps,
    requestedProfileId,
  } = selection

  // 3. Schedule hook
  const schedule = useBookingSchedule({
    bookingMethodCode: bookingInit?.bookingMethodCode,
    isHealthPackage,
    isDoctorShiftBooking,
    choosesDoctor,
    doctor: selection.doctor,
    setDoctor: selection.setDoctor,
    specialtyService: selection.specialtyService,
    healthPackage: selection.healthPackage,
    selectedBranchId: selection.selectedBranchId,
    healthPackageBranchId: selection.healthPackageBranchId,
    selectedSpecialtyId: selection.selectedSpecialtyId,
    setError,
    handleActionError,
  })

  // 4. Patient profiles & Form (tập trung tại usePatientProfiles)
  const patient = usePatientProfiles({
    isAuthenticated,
    requestedProfileId,
    setError,
    handleActionError,
  })

  // 5. Payment hook (from useBookingPayment)
  const bookingMethodCode = bookingInit?.bookingMethodCode

  const payment = useBookingPayment({
    branchId: selection.selectedBranchId || selection.healthPackageBranchId,
    bookingMethodCode,
    isHealthPackage,
    healthPackage: selection.healthPackage,
    healthPackageSlot: schedule.healthPackageSlot,
    selectedDoctorSlotId: schedule.selectedDoctorSlotId,
    slots: schedule.slots,
    time: schedule.time,
    selectedProfileId: patient.selectedProfileId,
    doctor: selection.doctor,
    isDoctorShiftBooking,
    specialtyService: selection.specialtyService,
    setError,
    handleActionError,
  })

  // Stepper navigation
  const next = () => {
    setError("")

    if (step === 1) {
      if (isHealthPackage) {
        if (!selection.healthPackageBranchId && !selection.selectedBranchId) {
          return setError("Vui lòng chọn cơ sở y tế.")
        }
        if (!selection.healthPackage) {
          return setError("Vui lòng chọn gói khám tại cơ sở.")
        }
        if (!schedule.date || !schedule.time) {
          return setError("Vui lòng chọn ngày và giờ khám.")
        }
      } else {
        if (choosesDoctor && !selection.doctor) return setError("Vui lòng chọn bác sĩ.")
        if (!choosesDoctor && (!selection.selectedBranchId || !selection.selectedSpecialtyId)) {
          return setError("Vui lòng chọn chuyên khoa và cơ sở.")
        }
        if (!isDoctorShiftBooking && !selection.specialtyService) {
          return setError("Vui lòng chọn dịch vụ khám.")
        }
        if (!schedule.date || !schedule.time) {
          return setError("Vui lòng chọn ngày và giờ khám.")
        }
      }

      if (!isAuthenticated) {
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href)
          if (bookingFlow) url.searchParams.set("flow", bookingFlow)
          if (selection.selectedBranchId) url.searchParams.set("branchId", selection.selectedBranchId)
          if (selection.selectedSpecialtyId) url.searchParams.set("specialtyId", selection.selectedSpecialtyId)
          if (selection.specialtyService?.id) url.searchParams.set("serviceId", selection.specialtyService.id)
          if (selection.doctor?.id) url.searchParams.set("doctor", selection.doctor.id)
          if (schedule.date) url.searchParams.set("date", schedule.date)
          if (selection.healthPackageCode) url.searchParams.set("packageId", selection.healthPackageCode)
          const redirectPath = url.pathname + url.search
          router.push(`/login?redirect=${encodeURIComponent(redirectPath)}`)
        } else {
          router.push(`/login?redirect=${encodeURIComponent("/dat-lich")}`)
        }
        return
      }

      setStep(3)
      return
    }

    if (step === 3) {
      if (!patient.selectedProfileId) return setError("Vui lòng chọn hoặc tạo hồ sơ người bệnh.")
      setStep(4)
      return
    }

    if (step === 4) {
      setStep(5)
      return
    }

    if (step === 5) {
      payment.submit()
      return
    }
  }

  return {
    // Flow
    step,
    setStep,
    steps,
    bookingFlow,
    isFollowupMode,
    followupDiagnosis,
    followupLastVisitDate,
    flowConfig,
    choosesDoctor,
    isDoctorShiftBooking,
    isHealthPackage,
    pending: payment.pending,
    next,
    submit: payment.submit,

    // Selection
    directory,
    doctors,
    loadingDoctors: loadingBookingInit,
    filteredDoctors: selection.filteredDoctors,
    doctor: selection.doctor,
    setDoctor: selection.setDoctor,
    specialty: selection.specialty,
    selectedSpecialtyId: selection.selectedSpecialtyId,
    selectedBranchId: selection.selectedBranchId,
    setSelectedBranchId: selection.setSelectedBranchId,
    specialtyList: selection.specialtyList,
    appointmentBranches: selection.appointmentBranches,
    facilityPackages: selection.facilityPackages,
    specialtyServices: selection.specialtyServices,
    visibleSpecialtyServices: selection.specialtyServices,
    specialtyService: selection.specialtyService,
    setSpecialtyService: selection.setSpecialtyService,
    healthPackage: selection.healthPackage,
    setHealthPackage: selection.setHealthPackage,
    healthPackageCode: selection.healthPackageCode,
    healthPackageBranchId: selection.healthPackageBranchId,
    setHealthPackageBranchId: selection.setHealthPackageBranchId,
    chooseDoctor: selection.chooseDoctor,
    chooseSpecialty: selection.chooseSpecialty,
    chooseBranch: selection.chooseBranch,
    branchName: selection.branchName,

    // Schedule
    dates: schedule.dates,
    setDates: schedule.setDates,
    date: schedule.date,
    setDate: schedule.setDate,
    slots: schedule.slots,
    setSlots: schedule.setSlots,
    time: schedule.time,
    setTime: schedule.setTime,
    chooseDate: schedule.chooseDate,
    selectTimeSlot: schedule.selectTimeSlot,
    loadingSlots: schedule.loadingSlots,
    slotError: schedule.slotError,
    retryLoadSlots: schedule.retryLoadSlots,
    availableDoctors: schedule.availableDoctors,
    selectedDoctorSlotId: schedule.selectedDoctorSlotId,
    setSelectedDoctorSlotId: schedule.setSelectedDoctorSlotId,
    availableMonths: schedule.availableMonths,
    activeMonth: schedule.activeMonth,
    calendarGrid: schedule.calendarGrid,
    monthIndex: schedule.monthIndex,
    setMonthIndex: schedule.setMonthIndex,
    healthPackageSchedule: schedule.healthPackageSchedule,
    healthPackageSlot: schedule.healthPackageSlot,

    // Patient Profiles
    profiles: patient.profiles,
    setProfiles: patient.setProfiles,
    loadingProfiles: patient.loadingProfiles,
    selectedProfileId: patient.selectedProfileId,
    setSelectedProfileId: patient.setSelectedProfileId,
    selectedProfile: patient.selectedProfile,
    activeProfile: patient.activeProfile,
    profileGroup: patient.profileGroup,
    setProfileGroup: patient.setProfileGroup,
    showNewProfile: patient.showNewProfile,
    setShowNewProfile: patient.setShowNewProfile,
    viewingProfile: patient.viewingProfile,
    setViewingProfile: patient.setViewingProfile,
    createProfile: patient.createProfile,

    // Profile Form
    profileForm: patient,

    // Payment
    appliedVoucher: payment.appliedVoucher,
    setAppliedVoucher: payment.setAppliedVoucher,
    paymentMethod: payment.paymentMethod,
    setPaymentMethod: payment.setPaymentMethod,
    ticket: payment.ticket,
    paymentId: payment.paymentId,
    totalAmount: payment.totalAmount,
    handleSimulatePayment: payment.handleSimulatePayment,
    retryPayosPayment: payment.retryPayosPayment,

    // Error
    error,
    setError,
    handleActionError,
  }
}
