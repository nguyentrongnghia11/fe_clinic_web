"use client"

import React, { useMemo } from "react"
import { ChevronLeft, User, Users } from "lucide-react"
import type { ScannedDocument } from "../../utils/documentQrParser"
import type { PatientProfile, Doctor, SpecialtyService, TimeSlot as Slot } from "../../models/booking.model"
import type { HealthPackage, HealthPackageSchedule } from "@/modules/client/directory/models/directory.model"
import { isSelfProfile } from "../../utils/bookingHelpers"
import type { ProfileSaveError } from "../../hooks/usePatientProfiles"

import Step3ProfileGrid from "./step3/Step3ProfileGrid"
import Step3NewProfileForm, { type NewProfileData } from "./step3/Step3NewProfileForm"

export interface Step3ProfileSelectionProps {
  profiles: PatientProfile[]
  selectedProfileId: string
  setSelectedProfileId: (id: string) => void
  profileGroup: "self" | "relative"
  setProfileGroup: (group: "self" | "relative") => void
  showNewProfile: boolean
  setShowNewProfile: (show: boolean) => void
  newProfile: NewProfileData
  setNewProfile: React.Dispatch<React.SetStateAction<NewProfileData>>
  createProfile: (onError: (error: ProfileSaveError) => void) => void
  pending: boolean
  handleScannedDocument: (data: ScannedDocument) => void
  onViewProfile: (profile: PatientProfile) => void
  provincesList: Array<{ code: string; name: string }>
  wardsList: Array<{ code: string; name: string }>
  handleProvinceChange: (code: string) => void
  handleWardChange: (code: string) => void
  // Aside summary props
  doctor: Doctor | null
  specialty: string
  specialtyService: SpecialtyService | null
  isHealthPackage: boolean
  healthPackage: HealthPackage | null
  selectedBranchId: string
  directory: any
  date: string
  time: string
  slots: Slot[]
  choosesDoctor: boolean
  branchName?: (bId: string) => string
  healthPackageSchedule?: HealthPackageSchedule | null
  healthPackageSlot?: { startTime: string; endTime: string } | null
}

export default function Step3ProfileSelection({
  profiles,
  selectedProfileId,
  setSelectedProfileId,
  profileGroup,
  setProfileGroup,
  showNewProfile,
  setShowNewProfile,
  newProfile,
  setNewProfile,
  createProfile,
  pending,
  handleScannedDocument,
  onViewProfile,
  provincesList,
  wardsList,
  handleProvinceChange,
  handleWardChange,
}: Step3ProfileSelectionProps) {
  const visibleProfiles = useMemo(() => {
    if (profileGroup === "self") return profiles.filter((p) => isSelfProfile(p))
    return profiles.filter((p) => !isSelfProfile(p))
  }, [profiles, profileGroup])

  const selfProfilesCount = useMemo(() => profiles.filter((p) => isSelfProfile(p)).length, [profiles])
  const relativeProfilesCount = useMemo(() => profiles.filter((p) => !isSelfProfile(p)).length, [profiles])

  return (
    <div className="w-full">
      <div className="w-full flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            {showNewProfile ? (
              <div className="flex items-center justify-between w-full">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Thêm hồ sơ mới</h2>
                  <p className="mt-0.5 text-xs text-slate-400">Nhập thông tin hành chính theo chuẩn Bộ Y tế.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewProfile(false)}
                  className="inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Quay lại</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Chọn hồ sơ khám bệnh</h2>
                  <p className="mt-0.5 text-xs text-slate-500 font-medium">Vui lòng chọn hồ sơ bệnh nhân cho lịch hẹn này.</p>
                </div>

                {/* Segmented Control Tab */}
                <div className="inline-flex p-1 rounded bg-slate-100/90 border border-slate-200/60 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileGroup("self")
                      const selfProfile = profiles.find((p) => isSelfProfile(p))
                      if (selfProfile) setSelectedProfileId(selfProfile.id)
                    }}
                    className={`flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      profileGroup === "self"
                        ? "bg-white text-slate-900 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <User className={`h-4 w-4 shrink-0 ${profileGroup === "self" ? "text-[#28a745]" : "text-slate-400"}`} />
                    <span className="whitespace-nowrap">Bản thân</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        profileGroup === "self"
                          ? "bg-[#28a745]/10 text-[#28a745]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {selfProfilesCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileGroup("relative")
                      const currentIsRelative = profiles.some((p) => p.id === selectedProfileId && !isSelfProfile(p))
                      if (!currentIsRelative) {
                        const firstRelative = profiles.find((p) => !isSelfProfile(p))
                        if (firstRelative) setSelectedProfileId(firstRelative.id)
                        else setSelectedProfileId("")
                      }
                    }}
                    className={`flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      profileGroup === "relative"
                        ? "bg-white text-slate-900 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Users className={`h-4 w-4 shrink-0 ${profileGroup === "relative" ? "text-[#28a745]" : "text-slate-400"}`} />
                    <span className="whitespace-nowrap">Người thân</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        profileGroup === "relative"
                          ? "bg-[#28a745]/10 text-[#28a745]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {relativeProfilesCount}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="pt-5 flex-1">
            {showNewProfile ? (
              <Step3NewProfileForm
                newProfile={newProfile}
                setNewProfile={setNewProfile}
                createProfile={createProfile}
                onCancel={() => setShowNewProfile(false)}
                pending={pending}
                handleScannedDocument={handleScannedDocument}
                provincesList={provincesList}
                wardsList={wardsList}
                handleProvinceChange={handleProvinceChange}
                handleWardChange={handleWardChange}
              />
            ) : (
              <Step3ProfileGrid
                profiles={profiles}
                visibleProfiles={visibleProfiles}
                selectedProfileId={selectedProfileId}
                setSelectedProfileId={setSelectedProfileId}
                profileGroup={profileGroup}
                setProfileGroup={setProfileGroup}
                pending={pending}
                onAddNewProfile={(relationship) => {
                  setShowNewProfile(true)
                  setNewProfile((v) => ({ ...v, relationshipToAccount: relationship }))
                }}
                onViewProfile={onViewProfile}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
