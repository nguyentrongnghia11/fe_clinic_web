"use client"

import { useState, useMemo, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import type { Doctor, SpecialtyService } from "../services/bookingService"
import { BOOKING_FLOWS, parseBookingFlow, type BookingFlow, receptionPlaceholder } from "../utils/bookingHelpers"
import { findBranchBySlugOrId, findSpecialtyBySlugOrId, findDoctorBySlugOrId } from "@/common/utils/slug"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"

export interface UseBookingSelectionOptions {
  directory: any
  doctors: Doctor[]
  healthPackages: HealthPackage[]
  services?: SpecialtyService[]
  setError: (msg: string) => void
}

export function useBookingSelection({
  directory,
  doctors,
  healthPackages,
  services = [],
  setError,
}: UseBookingSelectionOptions) {
  const searchParams = useSearchParams()

  // 1. Phân giải flow và config từ URL
  const urlFlow = searchParams.get("flow") || searchParams.get("type")
  const rawDoctorParam = searchParams.get("doctor") || searchParams.get("doctorId")
  const bookingFlow: BookingFlow = rawDoctorParam && !urlFlow ? "doctor" : parseBookingFlow(urlFlow)
  const isFollowupMode = bookingFlow === "followup" || searchParams.get("flow") === "followup"
  const followupDiagnosis = searchParams.get("diagnosis") || ""
  const rawLastVisit = searchParams.get("lastVisit") || searchParams.get("date") || ""
  const followupLastVisitDate = rawLastVisit.replace(/-/g, "/")

  const flowConfig = useMemo(() => {
    return BOOKING_FLOWS.find((item) => item.id === bookingFlow) ?? BOOKING_FLOWS[0]
  }, [bookingFlow])

  const choosesDoctor = bookingFlow === "online-consultation" || bookingFlow === "doctor" || isFollowupMode
  const isDoctorShiftBooking = bookingFlow === "doctor" || bookingFlow === "online-consultation"
  const showsDoctorPicker = choosesDoctor
  const isHealthPackage = bookingFlow === "health-package"
  const hasDoctorStep = !choosesDoctor && !isHealthPackage

  const steps = useMemo(() => [
    bookingFlow === "health-package" ? "Gói khám sức khỏe" : choosesDoctor ? "Bác sĩ phụ trách" : "Dịch vụ khám",
    "Ngày & Giờ",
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

  const requestedBranchId = useMemo(() => {
    if (matchedBranch?.id) return matchedBranch.id
    if (requestedDoctor?.branchId) return requestedDoctor.branchId
    return rawBranchParam || ""
  }, [matchedBranch, requestedDoctor, rawBranchParam])

  // 3. Trạng thái lựa chọn của người dùng
  const [selectedBranchId, setSelectedBranchId] = useState(requestedBranchId || "")
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState(requestedSpecialtyId || "")
  const [doctor, setDoctor] = useState<Doctor | null>(requestedDoctor || null)
  const [specialtyService, setSpecialtyService] = useState<SpecialtyService | null>(null)
  const [healthPackage, setHealthPackage] = useState<HealthPackage | null>(null)
  const [healthPackageBranchId, setHealthPackageBranchId] = useState(requestedBranchId || "")

  const specialtyList = directory?.specialties || []
  const appointmentBranches = directory?.branches || []
  const specialtyServices = services.length > 0 ? services : (directory?.services || [])
  const filteredDoctors = doctors

  const selectedSpecialty = useMemo(() => {
    return specialtyList.find((s: any) => String(s.id) === selectedSpecialtyId) || null
  }, [specialtyList, selectedSpecialtyId])

  const specialty = selectedSpecialty?.name || doctor?.specialtyName || ""

  // Đồng bộ lại khi doctors hoặc danh mục tải về
  useEffect(() => {
    if (requestedDoctor) {
      setDoctor(requestedDoctor)
      if (requestedDoctor.branchId) setSelectedBranchId(requestedDoctor.branchId)
      if (requestedDoctor.specialtyID) setSelectedSpecialtyId(requestedDoctor.specialtyID)
    } else if (requestedSpecialtyId) {
      setSelectedSpecialtyId(requestedSpecialtyId)
    }
    if (requestedBranchId) {
      setSelectedBranchId(requestedBranchId)
      setHealthPackageBranchId(requestedBranchId)
    }
  }, [requestedDoctor, requestedBranchId, requestedSpecialtyId])

  useEffect(() => {
    if (rawPackageParam && healthPackages.length && !healthPackage) {
      const found = healthPackages.find((p) => p.code === rawPackageParam || p.slug === rawPackageParam)
      if (found) {
        setHealthPackage(found)
        setSpecialtyService(found as any)
      }
    }
  }, [rawPackageParam, healthPackages, healthPackage])

  useEffect(() => {
    if (rawServiceParam && specialtyServices.length && !specialtyService) {
      const found = specialtyServices.find((s: any) => s.id === rawServiceParam || s.code === rawServiceParam || s.slug === rawServiceParam)
      if (found) setSpecialtyService(found)
    }
  }, [rawServiceParam, specialtyServices, specialtyService])

  const branchName = (bId: string) =>
    appointmentBranches.find((b: any) => b.id === bId)?.name || ""

  const chooseDoctor = (item: Doctor) => {
    setDoctor(item)
    setSelectedBranchId(item.branchId)
    setSelectedSpecialtyId(item.specialtyID)
    setSpecialtyService(null)
    setError("")
  }

  const chooseSpecialty = (specialtyId: string, specialtyName: string) => {
    setSelectedSpecialtyId(specialtyId)
    setSpecialtyService(null)
    setError("")
    if (bookingFlow !== "doctor") {
      setDoctor(receptionPlaceholder(selectedBranchId, specialtyId, specialtyName))
    }
  }

  const chooseBranch = (branchId: string) => {
    setSelectedBranchId(branchId)
    setHealthPackageBranchId(branchId)
    setError("")
  }

  return {
    // Flow & URL sync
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
    requestedProfileId,
    requestedDoctor,
    // Selection state & actions
    specialty,
    selectedSpecialtyId,
    setSelectedSpecialtyId,
    selectedBranchId,
    setSelectedBranchId,
    doctor,
    setDoctor,
    specialtyServices,
    specialtyService,
    setSpecialtyService,
    healthPackageCode: healthPackage?.code || "",
    healthPackage,
    setHealthPackage,
    healthPackageBranchId,
    setHealthPackageBranchId,
    specialtyList,
    selectedSpecialty,
    appointmentBranches,
    filteredDoctors,
    facilityPackages: healthPackages,
    branchName,
    chooseDoctor,
    chooseSpecialty,
    chooseBranch,
  }
}
