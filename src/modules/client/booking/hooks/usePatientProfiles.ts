"use client"

import { useState, useEffect, useMemo, useTransition } from "react"
import toast from "react-hot-toast"
import type { PatientProfile } from "../models/booking.model"
import { getPatientProfilesAction, createPatientProfileAction } from "../actions/booking.actions"
import { isAuthenticationError, isSelfProfile, isMinor as checkIsMinor } from "../utils/bookingHelpers"
import { getProvinces, getWards, parseAndMatchVietnamAddress } from "../utils/vietnamAddressParser"
import type { ScannedDocument } from "../utils/documentQrParser"
import { profileHealthPayload, type ProfileHealthInfo } from "../models/profile-health.model"

export interface PatientProfileForm extends ProfileHealthInfo {
  fullName: string
  dateOfBirth: string
  gender: "" | "MALE" | "FEMALE" | "OTHER"
  relationshipToAccount: string
  phoneNumber: string
  nationalId: string
  healthInsuranceNumber: string
  provinceCode: string
  provinceName: string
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

export interface UsePatientProfilesOptions {
  isAuthenticated: boolean
  requestedProfileId?: string | null
  setError: (msg: string) => void
  handleActionError: (msg: string) => void
}

const editableErrorFields = [
  "fullName", "phoneNumber", "dateOfBirth", "gender", "relationshipToAccount", "nationalId",
  "healthInsuranceNumber", "occupation", "ethnicity", "nationality", "provinceCode", "wardCode",
  "streetAddress", "guardianName", "guardianPhone", "guardianRelationship", "height", "weight", "bloodGroup",
] as const satisfies readonly (keyof PatientProfileForm)[]

export type ProfileSaveError = {
  field?: (typeof editableErrorFields)[number]
  message: string
}

/**
 * Hook thống nhất quản lý toàn bộ Hồ sơ người bệnh (Danh sách hồ sơ + Form tạo mới + Quét QR CCCD/BHYT)
 */
export function usePatientProfiles({
  isAuthenticated,
  requestedProfileId,
  setError,
  handleActionError,
}: UsePatientProfilesOptions) {
  const [creatingProfile, startTransition] = useTransition()

  // 1. Quản lý danh sách hồ sơ
  const [profiles, setProfiles] = useState<PatientProfile[]>([])
  const [loadingProfiles, setLoadingProfiles] = useState(false)
  const [selectedProfileId, setSelectedProfileId] = useState("")
  const [profileGroup, setProfileGroup] = useState<"self" | "relative">("self")
  const [showNewProfile, setShowNewProfile] = useState(false)
  const [viewingProfile, setViewingProfile] = useState<PatientProfile | null>(null)

  // 2. Quản lý form nhập hồ sơ mới
  const [newProfile, setNewProfile] = useState<PatientProfileForm>(INITIAL_PROFILE_FORM)
  const provincesList = useMemo(() => getProvinces(), [])
  const wardsList = useMemo(() => getWards(newProfile.provinceCode), [newProfile.provinceCode])
  const isMinor = useMemo(() => checkIsMinor(newProfile.dateOfBirth, 15), [newProfile.dateOfBirth])

  // Tải danh sách hồ sơ khi đã đăng nhập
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
        const match = requestedProfileId ? result.data.find((p) => p.id === requestedProfileId) : null
        if (match) {
          setSelectedProfileId(match.id)
          setProfileGroup(match.isMainProfile || match.relationshipToAccount === "SELF" ? "self" : "relative")
        } else {
          const main = result.data.find((item) => item.isMainProfile || item.relationshipToAccount === "SELF") || result.data[0]
          setSelectedProfileId((curr) => curr || main?.id || "")
          setProfileGroup(main?.isMainProfile || main?.relationshipToAccount === "SELF" ? "self" : "relative")
        }
      }
    }

    void load()
    return () => {
      isCancelled = true
    }
  }, [isAuthenticated, requestedProfileId])

  const selectedProfile = profiles.find((p) => p.id === selectedProfileId) || null
  const activeProfile = selectedProfile || profiles.find((p) => isSelfProfile(p)) || profiles[0] || null

  // Thao tác form
  const resetProfileForm = () => {
    setNewProfile(INITIAL_PROFILE_FORM)
  }

  const handleProvinceChange = (provinceCode: string) => {
    const provinceName = provincesList.find((p) => p.code === provinceCode)?.name || ""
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
    setNewProfile((val) => ({ ...val, wardCode, wardName }))
  }

  const handleScannedDocument = (doc: ScannedDocument) => {
    if (doc.type === "CCCD") {
      const existing = profiles.find((p) => p.nationalId === doc.nationalId)
      if (existing) {
        toast.success(`Đã tự động chọn hồ sơ có sẵn: ${existing.fullName}`)
        setSelectedProfileId(existing.id)
        setProfileGroup(existing.isMainProfile || existing.relationshipToAccount === "SELF" ? "self" : "relative")
        setShowNewProfile(false)
        return
      }

      const match = parseAndMatchVietnamAddress(doc.address || "")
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
        setSelectedProfileId(existing.id)
        setProfileGroup(existing.isMainProfile || existing.relationshipToAccount === "SELF" ? "self" : "relative")
        setShowNewProfile(false)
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

  // Tạo mới hồ sơ (tự động validate và đóng form)
  const createProfile = (onError: (error: ProfileSaveError) => void) => {
    setError("")
    const reportValidationError = (field: NonNullable<ProfileSaveError["field"]>, message: string) => onError({ field, message })
    const fullName = newProfile.fullName.trim()
    const phone = newProfile.phoneNumber.trim()
    const nid = newProfile.nationalId?.trim() || ""
    const birthDate = newProfile.dateOfBirth
    const today = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10)

    if (!fullName) return reportValidationError("fullName", "Vui lòng nhập họ và tên người bệnh.")
    if (fullName.length > 100) return reportValidationError("fullName", "Họ và tên không được dài quá 100 ký tự.")
    if (!phone) return reportValidationError("phoneNumber", "Vui lòng nhập số điện thoại liên hệ.")
    if (!/^\d{10,11}$/.test(phone)) return reportValidationError("phoneNumber", "Vui lòng nhập số điện thoại gồm 10 hoặc 11 chữ số.")
    if (!birthDate) return reportValidationError("dateOfBirth", "Vui lòng nhập ngày sinh người bệnh.")
    const parsedBirthDate = new Date(birthDate)
    if (Number.isNaN(parsedBirthDate.getTime()) || parsedBirthDate.toISOString().slice(0, 10) !== birthDate || birthDate > today) {
      return reportValidationError("dateOfBirth", "Vui lòng nhập ngày sinh hợp lệ, không sau ngày hôm nay.")
    }
    if (!newProfile.gender) return reportValidationError("gender", "Vui lòng chọn giới tính.")
    if (!isMinor && !nid) return reportValidationError("nationalId", "Vui lòng nhập số CCCD / Hộ chiếu cho người bệnh từ 15 tuổi trở lên.")
    if (!isMinor && !/^(?:\d{9}|\d{12})$/.test(nid)) return reportValidationError("nationalId", "Vui lòng nhập CCCD 12 chữ số hoặc CMND 9 chữ số.")
    if (!newProfile.provinceCode) return reportValidationError("provinceCode", "Vui lòng chọn Tỉnh / Thành phố.")
    if (!newProfile.wardCode) return reportValidationError("wardCode", "Vui lòng chọn Phường / Xã.")
    if (!newProfile.streetAddress.trim()) return reportValidationError("streetAddress", "Vui lòng nhập địa chỉ cụ thể.")
    if (isMinor) {
      if (!newProfile.guardianName.trim()) return reportValidationError("guardianName", "Vui lòng nhập họ và tên người giám hộ.")
      if (!newProfile.guardianPhone.trim()) return reportValidationError("guardianPhone", "Vui lòng nhập số điện thoại người giám hộ.")
      if (!/^\d{10,11}$/.test(newProfile.guardianPhone.trim())) return reportValidationError("guardianPhone", "Vui lòng nhập số điện thoại gồm 10 hoặc 11 chữ số.")
      if (!newProfile.guardianRelationship) return reportValidationError("guardianRelationship", "Vui lòng chọn quan hệ với người giám hộ.")
    }

    startTransition(async () => {
      const result = await createPatientProfileAction({
        fullName,
        dateOfBirth: newProfile.dateOfBirth,
        gender: newProfile.gender || undefined,
        phoneNumber: phone,
        relationshipToAccount: profileGroup === "self" ? "SELF" : newProfile.relationshipToAccount,
        nationalId: nid || undefined,
        healthInsuranceNumber: newProfile.healthInsuranceNumber?.trim() || undefined,
        provinceCode: newProfile.provinceCode || undefined,
        provinceName: newProfile.provinceName || undefined,
        wardCode: newProfile.wardCode || undefined,
        wardName: newProfile.wardName || undefined,
        streetAddress: newProfile.streetAddress.trim(),
        ethnicity: newProfile.ethnicity || undefined,
        nationality: newProfile.nationality || undefined,
        occupation: newProfile.occupation || undefined,
        guardianName: isMinor ? newProfile.guardianName.trim() : undefined,
        guardianPhone: isMinor ? newProfile.guardianPhone.trim() : undefined,
        guardianRelationship: isMinor ? newProfile.guardianRelationship.trim() : undefined,
        ...profileHealthPayload(newProfile),
        medicalHistory: newProfile.medicalHistory || undefined,
        allergies: newProfile.allergies || undefined,
        bloodGroup: newProfile.bloodGroup || undefined,
        height: newProfile.height ? Number(newProfile.height) : undefined,
        weight: newProfile.weight ? Number(newProfile.weight) : undefined,
      })

      if (!result.success) {
        if (isAuthenticationError(result.error)) {
          handleActionError(result.error)
        } else {
          const field = editableErrorFields.find((key) => typeof result.fieldErrors?.[key] === "string")
          const fieldMessage = field ? result.fieldErrors?.[field] : undefined
          onError({ field, message: fieldMessage || result.error })
        }
        return
      }

      setProfiles((prev) => [result.data, ...prev])
      setSelectedProfileId(result.data.id)
      setShowNewProfile(false)
      resetProfileForm()
    })
  }

  return {
    creatingProfile,
    // Danh sách & Lựa chọn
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

    // Form nhập liệu
    newProfile,
    setNewProfile,
    isMinor,
    provincesList,
    wardsList,
    handleProvinceChange,
    handleWardChange,
    handleScannedDocument,
    resetProfileForm,
    createProfile,
  }
}
