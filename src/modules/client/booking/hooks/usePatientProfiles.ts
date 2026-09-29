"use client"

import { useState, useEffect, useMemo, useTransition } from "react"
import toast from "react-hot-toast"
import type { PatientProfile } from "../services/bookingService"
import { getPatientProfilesAction, createPatientProfileAction } from "../actions/booking.actions"
import { isSelfProfile, isMinor as checkIsMinor } from "../utils/bookingHelpers"
import { getProvinces, getWards, parseAndMatchVietnamAddress } from "../utils/vietnamAddressParser"
import type { ScannedDocument } from "../utils/documentQrParser"

export interface PatientProfileForm {
  fullName: string
  dateOfBirth: string
  gender: "" | "MALE" | "FEMALE" | "OTHER"
  relationshipToAccount: string
  phoneNumber: string
  nationalId: string
  healthInsuranceNumber: string
  provinceCode: string
  provinceName: string
  districtCode: string
  districtName: string
  wardCode: string
  wardName: string
  streetAddress: string
  ethnicity: string
  nationality: string
  occupation: string
  guardianName: string
  guardianPhone: string
  guardianRelationship: string
  medicalHistory: string
  allergies: string
  bloodGroup: string
  height: string | number
  weight: string | number
}

export const INITIAL_PROFILE_FORM: PatientProfileForm = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  relationshipToAccount: "OTHER",
  phoneNumber: "",
  nationalId: "",
  healthInsuranceNumber: "",
  provinceCode: "",
  provinceName: "",
  districtCode: "",
  districtName: "",
  wardCode: "",
  wardName: "",
  streetAddress: "",
  ethnicity: "",
  nationality: "Việt Nam",
  occupation: "",
  guardianName: "",
  guardianPhone: "",
  guardianRelationship: "",
  medicalHistory: "",
  allergies: "",
  bloodGroup: "",
  height: "",
  weight: "",
}

export interface UsePatientProfileFormOptions {
  profiles?: PatientProfile[]
  onSelectExistingProfile?: (profile: PatientProfile) => void
}

export function usePatientProfileForm(options: UsePatientProfileFormOptions = {}) {
  const { profiles = [], onSelectExistingProfile } = options
  const [newProfile, setNewProfile] = useState<PatientProfileForm>(INITIAL_PROFILE_FORM)
  const provincesList = useMemo(() => getProvinces(), [])
  const [wardsList, setWardsList] = useState<Array<{ code: string; name: string }>>([])

  const isMinor = useMemo(() => {
    return checkIsMinor(newProfile.dateOfBirth, 15)
  }, [newProfile.dateOfBirth])

  const updateProfileField = <K extends keyof PatientProfileForm>(
    key: K,
    value: PatientProfileForm[K]
  ) => {
    setNewProfile((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const resetProfileForm = () => {
    setNewProfile(INITIAL_PROFILE_FORM)
    setWardsList([])
  }

  const handleProvinceChange = (provinceCode: string) => {
    const provinceName = provincesList.find((p) => p.code === provinceCode)?.name || ""
    const nextWards = getWards(provinceCode)
    setWardsList(nextWards)
    setNewProfile((val) => ({
      ...val,
      provinceCode,
      provinceName,
      wardCode: "",
      wardName: "",
    }))
  }

  const handleWardChange = (wardCode: string) => {
    const wardName = wardsList.find((w) => w.code === wardCode)?.name || ""
    setNewProfile((val) => ({
      ...val,
      wardCode,
      wardName,
    }))
  }

  const handleScannedDocument = (doc: ScannedDocument) => {
    if (doc.type === "CCCD") {
      const existing = profiles.find((p) => p.nationalId === doc.nationalId)
      if (existing) {
        toast.success(`Đã tự động chọn hồ sơ có sẵn: ${existing.fullName}`)
        onSelectExistingProfile?.(existing)
        return
      }

      const match = parseAndMatchVietnamAddress(doc.address || "")
      if (match.provinceCode) {
        setWardsList(getWards(match.provinceCode))
      }

      setNewProfile((prev) => ({
        ...prev,
        fullName: doc.fullName || prev.fullName,
        nationalId: doc.nationalId || prev.nationalId,
        dateOfBirth: doc.dateOfBirth || prev.dateOfBirth,
        gender: (doc.gender as any) || prev.gender,
        provinceCode: match.provinceCode || prev.provinceCode,
        provinceName: match.provinceName || prev.provinceName,
        wardCode: match.wardCode || prev.wardCode,
        wardName: match.wardName || prev.wardName,
        streetAddress: match.streetAddress || doc.address || prev.streetAddress,
      }))
      toast.success("Đã điền tự động thông tin từ CCCD!")
    } else if (doc.type === "BHYT") {
      const existing = profiles.find((p) => p.healthInsuranceNumber === doc.healthInsuranceNumber)
      if (existing) {
        toast.success(`Đã tự động chọn hồ sơ có sẵn: ${existing.fullName}`)
        onSelectExistingProfile?.(existing)
        return
      }

      setNewProfile((prev) => ({
        ...prev,
        fullName: prev.fullName || doc.fullName || "",
        dateOfBirth: prev.dateOfBirth || doc.dateOfBirth || "",
        gender: prev.gender || (doc.gender as any) || "",
        healthInsuranceNumber: doc.healthInsuranceNumber || "",
      }))
      toast.success("Đã điền thông tin thẻ BHYT thành công!")
    }
  }

  return {
    newProfile,
    setNewProfile,
    isMinor,
    provincesList,
    wardsList,
    updateProfileField,
    resetProfileForm,
    handleProvinceChange,
    handleWardChange,
    handleScannedDocument,
  }
}

export interface UsePatientProfilesOptions {
  isAuthenticated: boolean
  requestedProfileId?: string | null
  setError: (msg: string) => void
  handleActionError: (msg: string) => void
}

export function usePatientProfiles({
  isAuthenticated,
  requestedProfileId,
  setError,
  handleActionError,
}: UsePatientProfilesOptions) {
  const [, startTransition] = useTransition()
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [loadingProfiles, setLoadingProfiles] = useState(false)
  const [selectedProfileId, setSelectedProfileId] = useState("")
  const [profileGroup, setProfileGroup] = useState<"self" | "relative">("self")
  const [showNewProfile, setShowNewProfile] = useState(false)
  const [viewingProfile, setViewingProfile] = useState<PatientProfile | null>(null)

  // Fetch profiles when authenticated with narrow dependency [isAuthenticated, requestedProfileId]
  useEffect(() => {
    if (!isAuthenticated) return
    let isCancelled = false

    const load = async () => {
      setLoadingProfiles(true)
      const result = await getPatientProfilesAction()
      if (isCancelled) return
      setLoadingProfiles(false)

      if (result.success && result.data.length > 0) {
        setProfiles(result.data)
        if (requestedProfileId && result.data.some((p) => p.id === requestedProfileId)) {
          setSelectedProfileId(requestedProfileId)
          const target = result.data.find((p) => p.id === requestedProfileId)
          setProfileGroup(target?.isMainProfile || target?.relationshipToAccount === "SELF" ? "self" : "relative")
        } else {
          const main = result.data.find((item) => item.isMainProfile || item.relationshipToAccount === "SELF") || result.data[0]
          setSelectedProfileId((current) => current || main?.id || "")
          setProfileGroup(main?.isMainProfile || main?.relationshipToAccount === "SELF" ? "self" : "relative")
        }
      }
    }

    void load()

    return () => {
      isCancelled = true
    }
  }, [isAuthenticated, requestedProfileId])

  const selectedProfile = profiles.find((profile) => profile.id === selectedProfileId) || null
  const activeProfile = selectedProfile || profiles.find((p) => isSelfProfile(p)) || profiles[0] || null

  const createProfile = (
    newProfile: PatientProfileForm,
    isMinor: boolean,
    onSuccess?: () => void
  ) => {
    if (!newProfile.fullName.trim() || !newProfile.dateOfBirth) {
      return setError("Vui lòng nhập họ tên và ngày sinh người bệnh.")
    }
    if (!newProfile.phoneNumber?.trim()) {
      return setError("Vui lòng nhập số điện thoại liên hệ.")
    }
    if (!isMinor) {
      if (!newProfile.nationalId?.trim()) {
        return setError("Bệnh nhân từ 15 tuổi trở lên bắt buộc phải nhập số CCCD / Hộ chiếu.")
      }
      if (newProfile.nationalId.trim().length !== 12 && newProfile.nationalId.trim().length !== 9) {
        return setError("Số CCCD phải có đúng 12 chữ số (hoặc CMND 9 số).")
      }
    }
    if (!newProfile.provinceCode || !newProfile.wardCode || !newProfile.streetAddress.trim()) {
      return setError("Vui lòng điền đầy đủ Tỉnh/Thành phố, Phường/Xã và địa chỉ chi tiết.")
    }
    if (isMinor) {
      if (!newProfile.guardianName.trim() || !newProfile.guardianPhone.trim() || !newProfile.guardianRelationship.trim()) {
        return setError("Hồ sơ trẻ em dưới 15 tuổi yêu cầu nhập đầy đủ thông tin người giám hộ.")
      }
    }

    setError("")
    startTransition(async () => {
      const result = await createPatientProfileAction({
        fullName: newProfile.fullName.trim(),
        dateOfBirth: newProfile.dateOfBirth,
        gender: newProfile.gender || undefined,
        phoneNumber: newProfile.phoneNumber.trim(),
        relationshipToAccount: profileGroup === "self" ? "SELF" : newProfile.relationshipToAccount,
        nationalId: newProfile.nationalId?.trim() || undefined,
        healthInsuranceNumber: newProfile.healthInsuranceNumber?.trim() || undefined,
        provinceCode: newProfile.provinceCode || undefined,
        provinceName: newProfile.provinceName || undefined,
        districtCode: newProfile.districtCode || undefined,
        districtName: newProfile.districtName || undefined,
        wardCode: newProfile.wardCode || undefined,
        wardName: newProfile.wardName || undefined,
        streetAddress: newProfile.streetAddress?.trim() || undefined,
        ethnicity: newProfile.ethnicity || undefined,
        nationality: newProfile.nationality || undefined,
        occupation: newProfile.occupation || undefined,
        guardianName: isMinor ? newProfile.guardianName.trim() : undefined,
        guardianPhone: isMinor ? newProfile.guardianPhone.trim() : undefined,
        guardianRelationship: isMinor ? newProfile.guardianRelationship.trim() : undefined,
        medicalHistory: newProfile.medicalHistory || undefined,
        allergies: newProfile.allergies || undefined,
        bloodGroup: newProfile.bloodGroup || undefined,
        height: newProfile.height ? Number(newProfile.height) : undefined,
        weight: newProfile.weight ? Number(newProfile.weight) : undefined,
      })

      if (!result.success) {
        handleActionError(result.error)
        return
      }

      setProfiles((prev) => [result.data, ...prev])
      setSelectedProfileId(result.data.id)
      setShowNewProfile(false)
      onSuccess?.()
    })
  }

  return {
    profiles,
    setProfiles,
    loadingProfiles,
    selectedProfileId,
    setSelectedProfileId,
    selectedProfile,
    activeProfile,
    profileGroup,
    setProfileGroup,
    showNewProfile,
    setShowNewProfile,
    viewingProfile,
    setViewingProfile,
    createProfile,
  }
}
