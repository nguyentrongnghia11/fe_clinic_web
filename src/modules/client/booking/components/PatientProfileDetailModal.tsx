"use client"

import React, { useState, useMemo, useEffect } from "react"
import { X, Pencil, Activity } from "lucide-react"
import { Button } from "../../common/components/ui/Button"
import type { PatientProfile } from "../services/bookingService"
import { updatePatientProfileAction } from "../actions/booking.actions"
import { isSelfProfile } from "../utils/bookingHelpers"
import { getWards } from "../utils/vietnamAddressParser"

interface PatientProfileDetailModalProps {
  profile: PatientProfile | null
  isOpen: boolean
  onClose: () => void
  onProfileUpdated: (updated: PatientProfile) => void
  provincesList: Array<{ code: string; name: string }>
}

interface EditProfileForm {
  fullName?: string
  dateOfBirth?: string
  gender?: "MALE" | "FEMALE" | "OTHER"
  phoneNumber?: string
  nationalId?: string | null
  healthInsuranceNumber?: string | null
  provinceCode?: string | null
  provinceName?: string | null
  districtCode?: string | null
  districtName?: string | null
  wardCode?: string | null
  wardName?: string | null
  streetAddress?: string | null
  ethnicity?: string | null
  nationality?: string | null
  occupation?: string | null
  guardianName?: string | null
  guardianPhone?: string | null
  guardianRelationship?: string | null
  relationshipToAccount?: string
  medicalHistory?: string | null
  allergies?: string | null
  bloodGroup?: string | null
  height?: number | string | null
  weight?: number | string | null
}

export default function PatientProfileDetailModal({
  profile,
  isOpen,
  onClose,
  onProfileUpdated,
  provincesList,
}: PatientProfileDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editError, setEditError] = useState("")
  const [editForm, setEditForm] = useState<EditProfileForm>({})
  const [wardsList, setWardsList] = useState<Array<{ code: string; name: string }>>([])

  useEffect(() => {
    if (profile) {
      setIsEditing(false)
      setEditError("")
      setEditForm(profile)
      if (profile.provinceCode) {
        setWardsList(getWards(profile.provinceCode))
      } else {
        setWardsList([])
      }
    }
  }, [profile])

  const isMinor = useMemo(() => {
    if (!editForm.dateOfBirth) return false
    const dob = new Date(editForm.dateOfBirth)
    if (Number.isNaN(dob.getTime())) return false
    const ageDiffMs = Date.now() - dob.getTime()
    const ageDate = new Date(ageDiffMs)
    return Math.abs(ageDate.getUTCFullYear() - 1970) < 15
  }, [editForm.dateOfBirth])

  if (!isOpen || !profile) return null

  const startEdit = () => {
    setIsEditing(true)
    setEditError("")
    const dobFormatted = profile.dateOfBirth
      ? new Date(profile.dateOfBirth).toISOString().slice(0, 10)
      : ""
    setEditForm({
      fullName: profile.fullName || "",
      dateOfBirth: dobFormatted,
      gender: profile.gender,
      phoneNumber: profile.phoneNumber || "",
      nationalId: profile.nationalId || "",
      healthInsuranceNumber: profile.healthInsuranceNumber || "",
      provinceCode: profile.provinceCode || "",
      provinceName: profile.provinceName || "",
      districtCode: profile.districtCode || "",
      districtName: profile.districtName || "",
      wardCode: profile.wardCode || "",
      wardName: profile.wardName || "",
      streetAddress: profile.streetAddress || "",
      ethnicity: profile.ethnicity || "Kinh",
      nationality: profile.nationality || "Việt Nam",
      occupation: profile.occupation || "",
      guardianName: profile.guardianName || "",
      guardianPhone: profile.guardianPhone || "",
      guardianRelationship: profile.guardianRelationship || "",
      relationshipToAccount: profile.relationshipToAccount || "OTHER",
      medicalHistory: profile.medicalHistory || "",
      allergies: profile.allergies || "",
      bloodGroup: profile.bloodGroup || "",
      height: profile.height || "",
      weight: profile.weight || "",
    })
    if (profile.provinceCode) {
      setWardsList(getWards(profile.provinceCode))
    }
  }

  const handleProvinceChange = (provinceCode: string) => {
    const province = provincesList.find((p) => p.code === provinceCode)
    const wards = getWards(provinceCode)
    setWardsList(wards)
    setEditForm((prev: EditProfileForm) => ({
      ...prev,
      provinceCode,
      provinceName: province?.name || "",
      districtCode: "",
      districtName: "",
      wardCode: "",
      wardName: "",
    }))
  }

  const handleWardChange = (wardCode: string) => {
    const ward = wardsList.find((w) => w.code === wardCode)
    setEditForm((prev: EditProfileForm) => ({
      ...prev,
      wardCode,
      wardName: ward?.name || "",
    }))
  }

  const handleSave = async () => {
    if (!profile) return
    if (!editForm.fullName?.trim()) {
      setEditError("Vui lòng nhập họ và tên bệnh nhân.")
      return
    }
    if (!editForm.dateOfBirth) {
      setEditError("Vui lòng chọn ngày sinh.")
      return
    }
    if (!isMinor) {
      if (!editForm.nationalId?.trim()) {
        setEditError("Bệnh nhân từ 15 tuổi trở lên bắt buộc phải nhập số CCCD / Hộ chiếu.")
        return
      }
      if (editForm.nationalId.trim().length !== 12 && editForm.nationalId.trim().length !== 9) {
        setEditError("Số CCCD phải có đúng 12 chữ số (hoặc CMND 9 số).")
        return
      }
    }
    if (isMinor) {
      if (!editForm.guardianName?.trim() || !editForm.guardianPhone?.trim() || !editForm.guardianRelationship?.trim()) {
        setEditError("Hồ sơ trẻ em dưới 15 tuổi yêu cầu nhập đầy đủ thông tin người giám hộ.")
        return
      }
    }

    setEditError("")
    setIsSaving(true)
    try {
      const result = await updatePatientProfileAction(profile.id, {
        fullName: editForm.fullName.trim(),
        dateOfBirth: editForm.dateOfBirth,
        gender: editForm.gender,
        phoneNumber: editForm.phoneNumber?.trim() || undefined,
        nationalId: editForm.nationalId?.trim() || undefined,
        healthInsuranceNumber: editForm.healthInsuranceNumber?.trim() || undefined,
        provinceCode: editForm.provinceCode || undefined,
        provinceName: editForm.provinceName || undefined,
        wardCode: editForm.wardCode || undefined,
        wardName: editForm.wardName || undefined,
        streetAddress: editForm.streetAddress?.trim() || undefined,
        ethnicity: editForm.ethnicity?.trim() || undefined,
        nationality: editForm.nationality?.trim() || undefined,
        occupation: editForm.occupation?.trim() || undefined,
        guardianName: isMinor ? editForm.guardianName?.trim() : undefined,
        guardianPhone: isMinor ? editForm.guardianPhone?.trim() : undefined,
        guardianRelationship: isMinor ? editForm.guardianRelationship?.trim() : undefined,
        relationshipToAccount: editForm.relationshipToAccount || undefined,
        medicalHistory: editForm.medicalHistory?.trim() || undefined,
        allergies: editForm.allergies?.trim() || undefined,
        bloodGroup: editForm.bloodGroup?.trim() || undefined,
        height: editForm.height ? Number(editForm.height) : undefined,
        weight: editForm.weight ? Number(editForm.weight) : undefined,
      })

      if (!result.success) {
        setEditError(result.error || "Không thể lưu cập nhật hồ sơ")
        return
      }

      onProfileUpdated(result.data)
      setIsEditing(false)
    } catch (err: any) {
      setEditError(err?.message || "Lỗi khi lưu hồ sơ")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-150 space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                isSelfProfile(profile)
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                  : "bg-sky-50 text-sky-700 border border-sky-200/60"
              }`}
            >
              {profile.fullName.trim().split(/\s+/).slice(-2).map((p: string) => p[0]).join("").toUpperCase() || "BN"}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate">
                {isEditing ? "Chỉnh sửa hồ sơ bệnh nhân" : profile.fullName}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-block rounded-md px-2 py-0.2 text-[10px] font-semibold bg-slate-100 text-slate-600">
                  {isSelfProfile(profile)
                    ? "Bản thân (Chủ tài khoản)"
                    : profile.relationshipToAccount === "CHILD"
                    ? "Con"
                    : profile.relationshipToAccount === "PARENT"
                    ? "Cha / Mẹ"
                    : profile.relationshipToAccount === "SPOUSE"
                    ? "Vợ / Chồng"
                    : profile.relationshipToAccount === "GUARDIAN"
                    ? "Người giám hộ"
                    : "Người thân"}
                </span>
                {profile.patientCode && (
                  <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/50">
                    {profile.patientCode}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body: VIEW MODE */}
        {!isEditing ? (
          <div className="overflow-y-auto pr-1 space-y-3 flex-1 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mã hồ sơ (Mã BN)</p>
                <p className="mt-1 font-semibold text-slate-800 font-mono">
                  {profile.patientCode || "Chưa cấp"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ngày sinh & Tuổi</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString("vi-VN") : "—"}
                  {(() => {
                    if (!profile.dateOfBirth) return ""
                    const dob = new Date(profile.dateOfBirth)
                    if (Number.isNaN(dob.getTime())) return ""
                    const age = Math.abs(new Date(Date.now() - dob.getTime()).getUTCFullYear() - 1970)
                    return ` (${age} tuổi)`
                  })()}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Giới tính</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile.gender === "MALE" ? "Nam" : profile.gender === "FEMALE" ? "Nữ" : "Khác"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Số điện thoại</p>
                <p className="mt-1 font-semibold text-slate-800 font-mono">
                  {profile.phoneNumber || "Chưa cung cấp"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Số CCCD / Hộ chiếu</p>
                <p className="mt-1 font-semibold text-slate-800 font-mono">
                  {profile.nationalId || "Chưa cung cấp"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mã BHYT / BHXH</p>
                <p className="mt-1 font-semibold text-slate-800 font-mono">
                  {profile.healthInsuranceNumber || "Chưa cung cấp"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Nghề nghiệp</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile.occupation || "Chưa cung cấp"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dân tộc / Quốc tịch</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile.ethnicity || "Kinh"} / {profile.nationality || "Việt Nam"}
                </p>
              </div>
              <div className="col-span-2 p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Địa chỉ cư trú</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile.address || profile.streetAddress || "Chưa cung cấp"}
                </p>
              </div>
            </div>

            {/* Thông tin người giám hộ nếu có */}
            {(profile.guardianName || profile.guardianPhone) && (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/30 p-3 space-y-1.5">
                <p className="text-[11px] font-bold text-emerald-800">Thông tin người giám hộ</p>
                <div className="grid grid-cols-2 gap-2 text-slate-700">
                  <p>
                    <span className="text-slate-400">Họ tên:</span>{" "}
                    <span className="font-semibold">{profile.guardianName || "—"}</span>
                  </p>
                  <p>
                    <span className="text-slate-400">SĐT:</span>{" "}
                    <span className="font-semibold font-mono">{profile.guardianPhone || "—"}</span>
                  </p>
                  {profile.guardianRelationship && (
                    <p className="col-span-2">
                      <span className="text-slate-400">Quan hệ:</span>{" "}
                      <span className="font-semibold">{profile.guardianRelationship}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Thông tin thể trạng & Tiền sử y tế */}
            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Chỉ số thể trạng &amp; Tiền sử y tế</span>
                </p>
                {profile.bloodGroup && (
                  <span className="font-bold text-[10px] text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                    Nhóm máu {profile.bloodGroup}
                  </span>
                )}
              </div>

              {/* Thể trạng & BMI */}
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div className="bg-white p-2 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">Chiều cao</span>
                  <span className="font-semibold text-slate-800">{profile.height ? `${profile.height} cm` : "—"}</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">Cân nặng</span>
                  <span className="font-semibold text-slate-800">{profile.weight ? `${profile.weight} kg` : "—"}</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">BMI ước tính</span>
                  {profile.height && profile.weight ? (
                    <span className="font-bold text-slate-800">
                      {(Number(profile.weight) / ((Number(profile.height) / 100) * (Number(profile.height) / 100))).toFixed(1)}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </div>
              </div>

              {/* Tiền sử bệnh */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Tiền sử bệnh lý</span>
                <p className="font-medium text-slate-800 bg-white p-2 rounded-lg border border-slate-100">
                  {profile.medicalHistory || "Chưa ghi nhận bệnh lý mạn tính"}
                </p>
              </div>

              {/* Dị ứng */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Tiền sử dị ứng</span>
                <p className={`font-medium p-2 rounded-lg border ${
                  profile.allergies && !profile.allergies.includes("Không có")
                    ? "bg-amber-50 text-amber-900 border-amber-200 font-semibold"
                    : "bg-white text-slate-800 border-slate-100"
                }`}>
                  {profile.allergies || "Chưa ghi nhận tiền sử dị ứng"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Modal Body: EDIT MODE */
          <div className="overflow-y-auto pr-1 space-y-3.5 flex-1 text-xs">
            {editError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-700 font-medium">
                {editError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {/* Họ và tên */}
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.fullName || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Họ và tên đầy đủ"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Ngày sinh */}
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Ngày sinh <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  value={editForm.dateOfBirth || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, dateOfBirth: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Giới tính */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Giới tính</label>
                <select
                  value={editForm.gender || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, gender: e.target.value as any }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Chọn giới tính</option>
                  <option value="MALE">Nam</option>
                  <option value="FEMALE">Nữ</option>
                  <option value="OTHER">Khác</option>
                </select>
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Số điện thoại</label>
                <input
                  type="tel"
                  value={editForm.phoneNumber || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, phoneNumber: e.target.value.replace(/\D/g, "").slice(0, 11) }))}
                  placeholder="090..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Số CCCD / Hộ chiếu */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Số CCCD / Hộ chiếu {!isMinor ? <span className="text-red-500">*</span> : <span className="text-slate-400 font-normal text-[10px]">(Trẻ em không bắt buộc)</span>}
                </label>
                <input
                  type="text"
                  maxLength={12}
                  value={editForm.nationalId || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, nationalId: e.target.value.replace(/\D/g, "").slice(0, 12) }))}
                  placeholder={!isMinor ? "12 chữ số CCCD (bắt buộc)" : "12 chữ số (nếu có)"}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              {/* Mã thẻ BHYT */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Mã BHYT / BHXH</label>
                <input
                  type="text"
                  maxLength={15}
                  value={editForm.healthInsuranceNumber || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, healthInsuranceNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15) }))}
                  placeholder="15 ký tự"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              {/* Nghề nghiệp */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nghề nghiệp</label>
                <input
                  type="text"
                  value={editForm.occupation || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, occupation: e.target.value }))}
                  placeholder="Ví dụ: Học sinh, Kỹ sư..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Dân tộc */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Dân tộc</label>
                <input
                  type="text"
                  value={editForm.ethnicity || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, ethnicity: e.target.value }))}
                  placeholder="Kinh, Tày, Thái..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Tỉnh / Thành phố */}
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Tỉnh / Thành phố</label>
                <select
                  value={editForm.provinceCode || ""}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Chọn Tỉnh/Thành</option>
                  {provincesList.map((p) => (
                    <option key={p.code} value={p.code}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* Phường / Xã */}
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Phường / Xã</label>
                <select
                  value={editForm.wardCode || ""}
                  disabled={!editForm.provinceCode}
                  onChange={(e) => handleWardChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-50 disabled:cursor-not-allowed"
                >
                  <option value="">Chọn Phường/Xã</option>
                  {wardsList.map((w) => (
                    <option key={w.code} value={w.code}>{w.name}</option>
                  ))}
                </select>
              </div>

              {/* Địa chỉ cụ thể */}
              <div className="col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Địa chỉ cụ thể (Số nhà, tên đường)</label>
                <input
                  type="text"
                  value={editForm.streetAddress || ""}
                  onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, streetAddress: e.target.value }))}
                  placeholder="Số nhà, đường, thôn/xóm..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Giám hộ nếu dưới 15 tuổi */}
              {isMinor && (
                <div className="col-span-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 p-3.5 space-y-2.5 mt-1">
                  <div>
                    <p className="text-xs font-bold text-emerald-800">Thông tin người giám hộ (dưới 15 tuổi)</p>
                    <p className="text-[11px] text-slate-500">Bắt buộc đối với bệnh nhân dưới 15 tuổi.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-1">
                        Họ tên giám hộ <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={editForm.guardianName || ""}
                        onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, guardianName: e.target.value }))}
                        placeholder="Họ tên"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-1">
                        SĐT giám hộ <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={editForm.guardianPhone || ""}
                        onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, guardianPhone: e.target.value.replace(/\D/g, "").slice(0, 11) }))}
                        placeholder="SĐT"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-1">
                        Quan hệ <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={editForm.guardianRelationship || ""}
                        onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, guardianRelationship: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                      >
                        <option value="">Chọn quan hệ</option>
                        <option value="FATHER">Cha (Bố)</option>
                        <option value="MOTHER">Mẹ</option>
                        <option value="GRANDPARENT">Ông / bà</option>
                        <option value="SIBLING">Anh / chị / em</option>
                        <option value="OTHER">Khác</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Thông tin thể trạng & Tiền sử sức khỏe (Tùy chọn) */}
              <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-3 mt-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Thông tin thể trạng &amp; Tiền sử sức khỏe</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Hỗ trợ bác sĩ hội chẩn và chẩn đoán chính xác hơn
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded">
                    Tùy chọn
                  </span>
                </div>

                {/* Thể trạng & Nhóm máu */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">
                      Chiều cao (cm)
                    </label>
                    <input
                      type="number"
                      min="30"
                      max="250"
                      value={editForm.height || ""}
                      onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, height: e.target.value }))}
                      placeholder="170"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">
                      Cân nặng (kg)
                    </label>
                    <input
                      type="number"
                      min="2"
                      max="300"
                      step="0.5"
                      value={editForm.weight || ""}
                      onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, weight: e.target.value }))}
                      placeholder="65"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">
                      Nhóm máu
                    </label>
                    <select
                      value={editForm.bloodGroup || ""}
                      onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, bloodGroup: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    >
                      <option value="">Chưa rõ</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                </div>

                {/* Tiền sử bệnh */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-700">
                    Tiền sử bệnh lý mạn tính
                  </label>
                  <input
                    type="text"
                    value={editForm.medicalHistory || ""}
                    onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, medicalHistory: e.target.value }))}
                    placeholder="Tăng huyết áp, Đái tháo đường..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {["Tăng huyết áp", "Đái tháo đường", "Tim mạch", "Dạ dày", "Hen suyễn"].map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => {
                          setEditForm((prev: EditProfileForm) => {
                            const cur = prev.medicalHistory || ""
                            if (cur.includes(cond)) return prev
                            return { ...prev, medicalHistory: cur ? `${cur}, ${cond}` : cond }
                          })
                        }}
                        className="text-[10px] px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition"
                      >
                        + {cond}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tiền sử dị ứng */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-700">
                    Tiền sử dị ứng
                  </label>
                  <input
                    type="text"
                    value={editForm.allergies || ""}
                    onChange={(e) => setEditForm((prev: EditProfileForm) => ({ ...prev, allergies: e.target.value }))}
                    placeholder="Dị ứng Penicillin, Aspirin..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {["Không có dị ứng", "Penicillin / Amoxicillin", "Aspirin / NSAID", "Hải sản"].map((allg) => (
                      <button
                        key={allg}
                        type="button"
                        onClick={() => {
                          setEditForm((prev: EditProfileForm) => {
                            if (allg === "Không có dị ứng") return { ...prev, allergies: "Không có dị ứng" }
                            let cur = (prev.allergies || "").replace("Không có dị ứng", "").trim()
                            if (cur.includes(allg)) return prev
                            return { ...prev, allergies: cur ? `${cur}, ${allg}` : allg }
                          })
                        }}
                        className="text-[10px] px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition"
                      >
                        + {allg}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={startEdit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100/70 transition shadow-xs"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Chỉnh sửa hồ sơ</span>
              </button>
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="text-xs"
              >
                Đóng
              </Button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                Hủy bỏ
              </button>
              <Button
                size="sm"
                isLoading={isSaving}
                onClick={handleSave}
                className="text-xs px-4"
              >
                Lưu thay đổi
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
