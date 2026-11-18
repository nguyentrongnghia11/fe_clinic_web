"use client"

import { useMemo } from "react"
import { useSearchParams } from "next/navigation"
import type { Doctor } from "../models/booking.model"
import { BOOKING_FLOWS, parseBookingFlow, type BookingFlow } from "../utils/bookingHelpers"
import { findBranchBySlugOrId, findSpecialtyBySlugOrId, findDoctorBySlugOrId } from "@/common/utils/slug"

export interface UseBookingFlowConfigOptions {
  directory: any
  doctors: Doctor[]
}

export function useBookingFlowConfig({ directory, doctors }: UseBookingFlowConfigOptions) {
  const searchParams = useSearchParams()

  // 1. Phân giải flow và config từ URL
  const urlFlow = searchParams.get("flow") || searchParams.get("type")
  const rawDoctorParam = searchParams.get("doctor") || searchParams.get("doctorId")
  const bookingFlow: BookingFlow = parseBookingFlow(urlFlow, rawDoctorParam)
  const isFollowupMode = bookingFlow === "followup" || searchParams.get("flow") === "followup"
  const followupDiagnosis = searchParams.get("diagnosis") || ""
  const rawLastVisit = searchParams.get("lastVisit") || searchParams.get("date") || ""
  const followupLastVisitDate = rawLastVisit.replace(/-/g, "/")

  const flowConfig = useMemo(() => {
    return BOOKING_FLOWS.find((item) => item.id === bookingFlow) ?? BOOKING_FLOWS[0]
  }, [bookingFlow])

  const choosesDoctor = bookingFlow === "online-consultation" || bookingFlow === "doctor" || isFollowupMode
  const isDoctorShiftBooking = choosesDoctor
  const showsDoctorPicker = choosesDoctor
  const isHealthPackage = bookingFlow === "health-package"
  const hasDoctorStep = !choosesDoctor && !isHealthPackage

  const steps = useMemo(() => [
    bookingFlow === "health-package"
      ? "Gói khám & Lịch khám"
      : choosesDoctor
        ? "Bác sĩ & Lịch khám"
        : "Dịch vụ & Lịch khám",
    "Hồ sơ người bệnh",
    "Xác nhận thông tin",
    "Thanh toán",
  ], [bookingFlow, choosesDoctor])

  // 2. Phân giải tham số chỉ định từ URL
  const rawBranchParam = searchParams.get("branch") || searchParams.get("branchId") || ""
  const rawSpecialtyParam = searchParams.get("specialty") || searchParams.get("specialtyId") || ""
  const rawServiceParam = searchParams.get("service") || searchParams.get("serviceId") || ""
  const rawPackageParam = searchParams.get("package") || searchParams.get("packageId") || ""
  const requestedProfileId = searchParams.get("profileId")

  const matchedBranch = useMemo(() => {
    return findBranchBySlugOrId(directory?.branches, rawBranchParam)
  }, [directory?.branches, rawBranchParam])

  const requestedDoctor = useMemo(() => {
    if (!rawDoctorParam || !doctors.length) return null
    return findDoctorBySlugOrId(doctors, rawDoctorParam)
  }, [rawDoctorParam, doctors])

  const matchedSpecialty = useMemo(() => {
    return findSpecialtyBySlugOrId(directory?.specialties, rawSpecialtyParam)
  }, [directory?.specialties, rawSpecialtyParam])

  const requestedSpecialtyId = useMemo(() => {
    if (matchedSpecialty) return String(matchedSpecialty.id)
    if (requestedDoctor?.specialtyID) return String(requestedDoctor.specialtyID)
    return rawSpecialtyParam || ""
  }, [matchedSpecialty, requestedDoctor, rawSpecialtyParam])

  const requestedBranchId = String(matchedBranch?.id ?? requestedDoctor?.branchId ?? "")

  return {
    searchParams,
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
    requestedDoctor,
    requestedSpecialtyId,
    requestedBranchId,
  }
}
