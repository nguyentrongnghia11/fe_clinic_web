"use client"

import { useMemo, useEffect } from "react"
import type { SpecialtyService, Doctor } from "../models/booking.model"
import type { HealthPackage } from "@/modules/client/directory/models/directory.model"

export interface UseBookingFilteredCatalogOptions {
  directory: any
  services: SpecialtyService[]
  healthPackages: HealthPackage[]
  selectedSpecialtyId: string
  selectedBranchId: string
  healthPackageBranchId: string
  doctor: Doctor | null
  specialtyService: SpecialtyService | null
  setSpecialtyService: (service: SpecialtyService | null) => void
}

export function useBookingFilteredCatalog({
  directory,
  services,
  healthPackages,
  selectedSpecialtyId,
  selectedBranchId,
  healthPackageBranchId,
  doctor,
  specialtyService,
  setSpecialtyService,
}: UseBookingFilteredCatalogOptions) {
  const specialtyList = directory?.specialties || []
  const appointmentBranches = directory?.branches || []
  const allServices = services.length > 0 ? services : (directory?.services || [])

  // Lọc danh sách gói dịch vụ khám theo chuyên khoa và cơ sở đang chọn
  const specialtyServices = useMemo(() => {
    return allServices.filter((s: any) => {
      const matchSpecialty = !selectedSpecialtyId || String(s.specialtyId) === String(selectedSpecialtyId)
      const matchBranch = !selectedBranchId ||
        (Array.isArray(s.branches) && s.branches.length > 0
          ? s.branches.some((b: any) => String(b.id) === selectedBranchId)
          : String(s.branchId) === selectedBranchId)
      return matchSpecialty && matchBranch
    })
  }, [allServices, selectedSpecialtyId, selectedBranchId])

  // Lọc danh sách gói khám sức khỏe theo cơ sở đang chọn
  const facilityPackages = useMemo(() => {
    return healthPackages.filter((pkg: any) => {
      if (!selectedBranchId && !healthPackageBranchId) return true
      const bId = selectedBranchId || healthPackageBranchId
      return Array.isArray(pkg.branches) && pkg.branches.length > 0
        ? pkg.branches.some((b: any) => String(b.id) === bId)
        : String(pkg.branchId) === bId
    })
  }, [healthPackages, selectedBranchId, healthPackageBranchId])

  const selectedSpecialty = useMemo(() => {
    return specialtyList.find((s: any) => String(s.id) === selectedSpecialtyId) || null
  }, [specialtyList, selectedSpecialtyId])

  const specialty = selectedSpecialty?.name || doctor?.specialtyName || ""

  // Tự động bỏ chọn gói dịch vụ nếu không còn nằm trong danh sách của cơ sở/chuyên khoa mới
  useEffect(() => {
    if (specialtyService) {
      const stillValid = specialtyServices.some((s: any) => String(s.id) === String(specialtyService.id))
      if (!stillValid) {
        setSpecialtyService(null)
      }
    }
  }, [specialtyServices, specialtyService, setSpecialtyService])

  return {
    specialtyList,
    appointmentBranches,
    specialtyServices,
    facilityPackages,
    selectedSpecialty,
    specialty,
  }
}
