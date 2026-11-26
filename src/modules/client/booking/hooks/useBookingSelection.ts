"use client"

import { useState, useEffect } from "react"
import { findServicePackageBySlugOrId } from "@/common/utils/slug"
import type { Doctor, SpecialtyService } from "../models/booking.model"
import { receptionPlaceholder } from "../utils/bookingHelpers"
import type { HealthPackage } from "@/modules/client/directory/models/directory.model"
import { useBookingFlowConfig } from "./useBookingFlowConfig"
import { useBookingFilteredCatalog } from "./useBookingFilteredCatalog"

export interface UseBookingSelectionOptions {
  directory: any
  doctors: Doctor[]
  healthPackages: HealthPackage[]
  services?: SpecialtyService[]
  setError: (msg: string) => void
}

/**
 * Hook quản lý trạng thái chọn dịch vụ, bác sĩ, cơ sở trong Booking Wizard.
 * Tái cấu trúc theo SRP: Tách URL Flow Parser (useBookingFlowConfig) và Catalog Filter (useBookingFilteredCatalog).
 */
export function useBookingSelection({
  directory,
  doctors,
  healthPackages,
  services = [],
  setError,
}: UseBookingSelectionOptions) {
  // 1. Phân giải flow và config từ URL (SRP: useBookingFlowConfig)
  const flowConfigResult = useBookingFlowConfig({ directory, doctors })
  const {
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
  } = flowConfigResult

  // 2. Trạng thái lựa chọn hiện tại của người dùng
  const [selectedBranchId, setSelectedBranchId] = useState(requestedBranchId || "")
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState(requestedSpecialtyId || "")
  const [doctor, setDoctor] = useState<Doctor | null>(requestedDoctor || null)
  const [specialtyService, setSpecialtyService] = useState<SpecialtyService | null>(null)
  const [healthPackage, setHealthPackage] = useState<HealthPackage | null>(null)
  const [healthPackageBranchId, setHealthPackageBranchId] = useState(requestedBranchId || "")

  // 3. Lọc danh mục dịch vụ & gói khám theo lựa chọn (SRP: useBookingFilteredCatalog)
  const catalog = useBookingFilteredCatalog({
    directory,
    services,
    healthPackages,
    selectedSpecialtyId,
    selectedBranchId,
    healthPackageBranchId,
    doctor,
    specialtyService,
    setSpecialtyService,
  })

  const {
    specialtyList,
    appointmentBranches,
    specialtyServices,
    facilityPackages,
    selectedSpecialty,
    specialty,
  } = catalog

  // 4. Đồng bộ lại khi doctors hoặc danh mục tải về
  useEffect(() => {
    if (requestedDoctor) {
      setDoctor(requestedDoctor)
      if (requestedDoctor.branchId) setSelectedBranchId(String(requestedDoctor.branchId))
      if (requestedDoctor.specialtyID) setSelectedSpecialtyId(String(requestedDoctor.specialtyID))
    } else if (requestedSpecialtyId) {
      setSelectedSpecialtyId(requestedSpecialtyId)
    }
    if (requestedBranchId) {
      setSelectedBranchId(requestedBranchId)
      setHealthPackageBranchId(requestedBranchId)
    }
  }, [requestedDoctor, requestedBranchId, requestedSpecialtyId])

  useEffect(() => {
    if (selectedBranchId && appointmentBranches.length > 0) {
      const isValid = appointmentBranches.some((b: any) => String(b.id) === String(selectedBranchId))
      if (!isValid) {
        setSelectedBranchId("")
        setHealthPackageBranchId("")
      }
    }
  }, [appointmentBranches, selectedBranchId])

  useEffect(() => {
    if (rawPackageParam && healthPackages.length && !healthPackage) {
      const found = findServicePackageBySlugOrId(healthPackages, rawPackageParam)
      if (found) {
        setHealthPackage(found)
        setSpecialtyService(found as any)
        const defaultBranchId = (found as any).branchId || (found as any).branches?.[0]?.id
        if (!healthPackageBranchId && defaultBranchId) {
          setHealthPackageBranchId(String(defaultBranchId))
        }
        if (!selectedBranchId && defaultBranchId) {
          setSelectedBranchId(String(defaultBranchId))
        }
      }
    }
  }, [rawPackageParam, healthPackages, healthPackage, healthPackageBranchId, selectedBranchId])

  useEffect(() => {
    if (rawServiceParam && specialtyServices.length && !specialtyService) {
      const found = findServicePackageBySlugOrId<SpecialtyService>(specialtyServices, rawServiceParam)
      if (found) {
        setSpecialtyService(found)
        if (!selectedSpecialtyId && (found as any).specialtyId != null) {
          setSelectedSpecialtyId(String((found as any).specialtyId))
        }
        const defaultBranchId = (found as any).branchId || (found as any).branches?.[0]?.id
        if (!selectedBranchId && defaultBranchId) {
          setSelectedBranchId(String(defaultBranchId))
        }
      }
    }
  }, [rawServiceParam, specialtyServices, specialtyService, selectedSpecialtyId, selectedBranchId])

  // 5. Handlers / Actions
  const branchName = (bId: string) =>
    appointmentBranches.find((b: any) => String(b.id) === String(bId))?.name || ""

  const chooseDoctor = (item: Doctor) => {
    setDoctor(item)
    setSelectedBranchId(String(item.branchId))
    setSelectedSpecialtyId(String(item.specialtyID))
    setSpecialtyService(null)
    setError("")
  }

  const chooseSpecialty = (specialtyId: string, specialtyName: string) => {
    setSelectedSpecialtyId(specialtyId)
    setSpecialtyService(null)
    setError("")
    if (!choosesDoctor && bookingFlow !== "doctor" && bookingFlow !== "online-consultation") {
      setDoctor(receptionPlaceholder(selectedBranchId, specialtyId, specialtyName))
    }
  }

  const chooseBranch = (branchId: string) => {
    const normalizedId = String(branchId)
    setSelectedBranchId(normalizedId)
    setHealthPackageBranchId(normalizedId)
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
    filteredDoctors: doctors,
    facilityPackages,
    branchName,
    chooseDoctor,
    chooseSpecialty,
    chooseBranch,
  }
}
