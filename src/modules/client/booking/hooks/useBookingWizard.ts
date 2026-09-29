"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { useHomepageQuery, useHealthPackagesQuery } from "@/modules/client/directory/hooks/useDirectory"
import {
  useBookingDoctors,
  useBookingUrlSync,
  useBookingSelection,
  useBookingSchedule,
} from "./useBookingQueries"
import { usePatientProfiles, usePatientProfileForm } from "./usePatientProfiles"
import { useBookingPayment } from "./useBookingPayment"
import { isAuthenticationError } from "../utils/bookingHelpers"
import { useBookingModalStore } from "../stores/bookingModal.store"

export function useBookingWizard() {
  const router = useRouter()
  const { openFollowupModal } = useBookingModalStore()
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

  // 1. Data queries & URL sync (from useBookingQueries)
  const { data: directory } = useHomepageQuery("")
  const { data: healthPackages = [] } = useHealthPackagesQuery("")
  const { data: doctors = [], isLoading: loadingDoctors } = useBookingDoctors()

  const urlSync = useBookingUrlSync(directory, doctors)
  const {
    bookingFlow,
    isFollowupMode,
    followupDiagnosis,
    followupLastVisitDate,
    flowConfig,
    choosesDoctor,
    isDoctorShiftBooking,
    showsDoctorPicker,
    isHealthPackage,
    hasDoctorStep,
    steps,
    rawServiceParam,
    rawPackageParam,
    requestedProfileId,
    requestedBranchId,
    requestedSpecialtyId,
    requestedDoctor,
  } = urlSync

  // 2. Selection hook (from useBookingQueries)
  const selection = useBookingSelection({
    bookingFlow,
    isHealthPackage,
    isDoctorShiftBooking,
    isFollowupMode,
    showsDoctorPicker,
    directory,
    doctors,
    healthPackages,
    rawServiceParam,
    rawPackageParam,
    requestedBranchId,
    requestedSpecialtyId,
    requestedDoctor,
    setError,
  })

  // 3. Schedule hook (from useBookingQueries)
  const schedule = useBookingSchedule({
    isHealthPackage,
    isDoctorShiftBooking,
    choosesDoctor,
    hasDoctorStep,
    doctor: selection.doctor,
    setDoctor: selection.setDoctor,
    specialtyService: selection.specialtyService,
    healthPackage: selection.healthPackage,
    selectedBranchId: selection.selectedBranchId,
    healthPackageBranchId: selection.healthPackageBranchId,
    selectedSpecialtyId: selection.selectedSpecialtyId,
    doctors,
    directory,
    setError,
    handleActionError,
  })

  // 4. Patient profiles & Form (from usePatientProfiles)
  const patient = usePatientProfiles({
    isAuthenticated,
    requestedProfileId,
    setError,
    handleActionError,
  })

  const profileForm = usePatientProfileForm({
    profiles: patient.profiles,
    onSelectExistingProfile: (existing) => {
      patient.setSelectedProfileId(existing.id)
      const isSelf = existing.isMainProfile || existing.relationshipToAccount === "SELF"
      patient.setProfileGroup(isSelf ? "self" : "relative")
      patient.setShowNewProfile(false)
    },
  })

  // 5. Payment hook (from useBookingPayment)
  const payment = useBookingPayment({
    isHealthPackage,
    healthPackage: selection.healthPackage,
    healthPackageSlot: schedule.healthPackageSlot,
    healthPackageScheduleId: schedule.healthPackageScheduleId,
    selectedDoctorSlotId: schedule.selectedDoctorSlotId,
    slots: schedule.slots,
    time: schedule.time,
    selectedProfileId: patient.selectedProfileId,
    doctor: selection.doctor,
    isDoctorShiftBooking,
    specialtyService: selection.specialtyService,
    setStep,
    setError,
    handleActionError,
  })

  // Auto open followup modal if in followup mode but doctor not yet chosen
  useEffect(() => {
    if (isFollowupMode && !requestedDoctor && !selection.doctor) {
      openFollowupModal()
    }
  }, [isFollowupMode, requestedDoctor, selection.doctor, openFollowupModal])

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

  const createProfile = () => {
    patient.createProfile(profileForm.newProfile, profileForm.isMinor, () => {
      profileForm.resetProfileForm()
    })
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
    loadingDoctors,
    filteredDoctors: selection.filteredDoctors,
    doctor: selection.doctor,
    setDoctor: selection.setDoctor,
    specialty: selection.specialty,
    selectedSpecialtyId: selection.selectedSpecialtyId,
    selectedBranchId: selection.selectedBranchId,
    setSelectedBranchId: selection.setSelectedBranchId,
    specialtyList: selection.specialtyList,
    appointmentBranches: selection.appointmentBranches,
    facilityBranches: selection.facilityBranches,
    facilityPackages: selection.facilityPackages,
    specialtyServices: selection.specialtyServices,
    visibleSpecialtyServices: selection.specialtyServices,
    specialtyService: selection.specialtyService,
    setSpecialtyService: selection.setSpecialtyService,
    healthPackage: selection.healthPackage,
    setHealthPackage: selection.setHealthPackage,
    healthPackageCode: selection.healthPackageCode,
    setHealthPackageCode: selection.setHealthPackageCode,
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
    availableDoctors: schedule.availableDoctors,
    selectedDoctorSlotId: schedule.selectedDoctorSlotId,
    setSelectedDoctorSlotId: schedule.setSelectedDoctorSlotId,
    availableMonths: schedule.availableMonths,
    activeMonth: schedule.activeMonth,
    calendarGrid: schedule.calendarGrid,
    monthIndex: schedule.monthIndex,
    setMonthIndex: schedule.setMonthIndex,
    hpMonthIndex: schedule.hpMonthIndex,
    setHpMonthIndex: schedule.setHpMonthIndex,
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
    createProfile,

    // Profile Form
    profileForm,

    // Payment
    appliedVoucher: payment.appliedVoucher,
    setAppliedVoucher: payment.setAppliedVoucher,
    paymentMethod: payment.paymentMethod,
    setPaymentMethod: payment.setPaymentMethod,
    ticket: payment.ticket,
    paymentId: payment.paymentId,
    handleSimulatePayment: payment.handleSimulatePayment,
    retryMomoPayment: payment.retryMomoPayment,

    // Error
    error,
    setError,
    handleActionError,
  }
}
