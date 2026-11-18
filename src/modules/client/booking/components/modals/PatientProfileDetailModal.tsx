"use client"

import { useState, useMemo, useEffect } from "react"
import { X, Pencil, Activity, AlertCircle, MapPin } from "lucide-react"
import { Button } from "../../../common/components/ui/Button"
import type { PatientProfile } from "../../models/booking.model"
import { updatePatientProfileAction } from "../../actions/booking.actions"
import { isSelfProfile } from "../../utils/bookingHelpers"
import { getWards } from "../../utils/vietnamAddressParser"
import ProfileHealthFields from "../ProfileHealthFields"
import { profileHealthPayload, type ProfileHealthInfo } from "../../models/profile-health.model"

interface PatientProfileDetailModalProps {
  profile: PatientProfile | null
  isOpen: boolean
  onClose: () => void
  onProfileUpdated: (updated: PatientProfile) => void
  provincesList: Array<{ code: string; name: string }>
}

interface EditProfileForm extends ProfileHealthInfo {
  fullName?: string
  dateOfBirth?: string
  gender?: "MALE" | "FEMALE" | "OTHER"
  phoneNumber?: string
  nationalId?: string | null
  healthInsuranceNumber?: string | null
  provinceCode?: string | null
  provinceName?: string | null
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

function InputField({
  label,
  value,
  onChange,
  required,
  type = "text",
  placeholder,
  mono,
  span2,
  note,
}: {
  label: string
  value: string | number
  onChange: (val: string) => void
  required?: boolean
  type?: string
  placeholder?: string
  mono?: boolean
  span2?: boolean
  note?: string
}) {
  return (
    <div className={span2 ? "col-span-2" : "col-span-2 sm:col-span-1"}>
      <label className="block text-[11px] font-bold text-slate-700 mb-1">
        {label} {required ? <span className="text-rose-500">*</span> : note ? <span className="text-slate-400 font-normal text-[10px]">{note}</span> : null}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 ${mono ? 'font-mono' : ''}`}
      />
    </div>
  )
}

const RELATION_LABELS: Record<string, string> = {
  CHILD: "Con",
  PARENT: "Cha / Mẹ",
  SPOUSE: "Vợ / Chồng",
  GUARDIAN: "Người giám hộ",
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
      setWardsList(profile.provinceCode ? getWards(profile.provinceCode) : [])
    }
  }, [profile])

  const isMinor = useMemo(() => {
    if (!editForm.dateOfBirth) return false
    const dob = new Date(editForm.dateOfBirth)
    if (Number.isNaN(dob.getTime())) return false
    const ageDiffMs = Date.now() - dob.getTime()
    return Math.abs(new Date(ageDiffMs).getUTCFullYear() - 1970) < 15
  }, [editForm.dateOfBirth])

  if (!isOpen || !profile) return null

  const startEdit = () => {
    setIsEditing(true)
    setEditError("")
    const dobFormatted = profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().slice(0, 10) : ""
    setEditForm({
      fullName: profile.fullName || "",
      dateOfBirth: dobFormatted,
      gender: profile.gender,
      phoneNumber: profile.phoneNumber || "",
      nationalId: profile.nationalId || "",
      healthInsuranceNumber: profile.healthInsuranceNumber || "",
      provinceCode: profile.provinceCode || "",
      provinceName: profile.provinceName || "",
      wardCode: profile.wardCode || "",
      wardName: profile.wardName || "",
      streetAddress: profile.streetAddress || "",
      ethnicity: profile.ethnicity || "Kinh",
      nationality: profile.nationality || "Việt Nam",
      occupation: profile.occupation || "",
      guardianName: profile.guardianName || "",
      guardianPhone: profile.guardianPhone || "",
      guardianRelationship: profile.guardianRelationship || "",
      ...profileHealthPayload(profile),
      medicalHistory: profile.medicalHistory || "",
      allergies: profile.allergies || "",
      bloodGroup: profile.bloodGroup || "",
      height: profile.height || "",
      weight: profile.weight || "",
    })
  }

  const handleProvinceChange = (code: string) => {
    const prov = provincesList.find((p) => p.code === code)
    setWardsList(code ? getWards(code) : [])
    setEditForm((prev) => ({
      ...prev,
      provinceCode: code,
      provinceName: prov?.name || "",
      wardCode: "",
      wardName: "",
    }))
  }

  const handleWardChange = (code: string) => {
    const ward = wardsList.find((w) => w.code === code)
    setEditForm((prev) => ({ ...prev, wardCode: code, wardName: ward?.name || "" }))
  }

  const handleSave = async () => {
    if (!editForm.fullName?.trim()) return setEditError("Vui lòng nhập họ và tên")
    if (!editForm.dateOfBirth) return setEditError("Vui lòng chọn ngày sinh")
    if (!isMinor && !editForm.nationalId?.trim()) return setEditError("Vui lòng nhập số CCCD / Định danh cá nhân")
    if (isMinor && (!editForm.guardianName?.trim() || !editForm.guardianPhone?.trim() || !editForm.guardianRelationship)) {
      return setEditError("Bệnh nhân dưới 15 tuổi bắt buộc có đầy đủ thông tin người giám hộ")
    }

    try {
      setIsSaving(true)
      setEditError("")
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
        guardianName: isMinor ? editForm.guardianName?.trim() || undefined : undefined,
        guardianPhone: isMinor ? editForm.guardianPhone?.trim() || undefined : undefined,
        guardianRelationship: isMinor ? editForm.guardianRelationship || undefined : undefined,
        ...profileHealthPayload(editForm),
        medicalHistory: editForm.medicalHistory?.trim() || undefined,
        allergies: editForm.allergies?.trim() || undefined,
        bloodGroup: editForm.bloodGroup || undefined,
        height: editForm.height ? Number(editForm.height) : undefined,
        weight: editForm.weight ? Number(editForm.weight) : undefined,
      })

      if (!result.success) return setEditError(result.error || "Không thể lưu cập nhật hồ sơ")
      onProfileUpdated(result.data)
      setIsEditing(false)
    } catch (err: any) {
      setEditError(err?.message || "Lỗi khi lưu hồ sơ")
    } finally {
      setIsSaving(false)
    }
  }

  const relationLabel = isSelfProfile(profile) ? "Bản thân (Chủ tài khoản)" : RELATION_LABELS[profile.relationshipToAccount || ""] || "Người thân"

  const patientAge = profile.dateOfBirth
    ? Math.abs(new Date(Date.now() - new Date(profile.dateOfBirth).getTime()).getUTCFullYear() - 1970)
    : null

  const bmiValue = profile.height && profile.weight
    ? Number((Number(profile.weight) / ((Number(profile.height) / 100) ** 2)).toFixed(1))
    : null
  const bmiHighlight = bmiValue
    ? bmiValue < 18.5
      ? "Thiếu cân"
      : bmiValue < 23
      ? "Bình thường"
      : bmiValue < 25
      ? "Tiền béo phì"
      : "Thừa cân"
    : undefined

  const renderTags = (text?: string | null, isAlert = false, emptyText = "Không ghi nhận") => {
    if (!text || !text.trim() || text.includes("Không có") || text.includes("Chưa ghi nhận")) {
      return <span className="text-slate-400 font-normal italic text-xs">{emptyText}</span>
    }
    const items = text.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)
    if (items.length === 0) {
      return <span className="text-slate-400 font-normal italic text-xs">{emptyText}</span>
    }
    return (
      <div className="flex flex-wrap gap-1.5 mt-1">
        {items.map((item, idx) => (
          <span
            key={idx}
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
              isAlert
                ? "bg-rose-50 text-rose-700 border border-rose-200/80"
                : "bg-slate-100 text-slate-700 border border-slate-200/80"
            }`}
          >
            {item}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div 
      className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-xl rounded-xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[88vh] flex flex-col" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-bold text-xs bg-slate-100 text-slate-700 border border-slate-200 tracking-wider">
              {profile.fullName.trim().split(/\s+/).slice(-2).map((p: string) => p[0]).join("").toUpperCase() || "BN"}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {isEditing ? "Chỉnh sửa hồ sơ bệnh nhân" : profile.fullName}
              </h3>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                  {relationLabel}
                </span>
                {profile.patientCode && (
                  <span className="font-mono text-[11px] text-slate-600 bg-slate-100 border border-slate-200/90 px-2 py-0.5 rounded">
                    Mã BN: {profile.patientCode}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* VIEW MODE: Phong cách hồ sơ y bạ chuẩn bệnh viện */}
        {!isEditing ? (
          <div className="overflow-y-auto pr-1.5 space-y-4 flex-1 text-xs custom-scrollbar">
            {/* 1. THÔNG TIN HÀNH CHÍNH & ĐỊNH DANH */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Thông tin hành chính
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                <div>
                  <span className="text-[11px] text-slate-400 block">Ngày sinh</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString("vi-VN") : "—"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Tuổi</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {patientAge ? `${patientAge} tuổi` : "—"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Giới tính</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {profile.gender === "MALE" ? "Nam" : profile.gender === "FEMALE" ? "Nữ" : "Khác"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Số điện thoại</span>
                  <span className="font-semibold font-mono text-slate-800 text-xs">
                    {profile.phoneNumber || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Số CCCD / Định danh</span>
                  <span className="font-semibold font-mono text-slate-800 text-xs">
                    {profile.nationalId || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Mã thẻ BHYT / BHXH</span>
                  <span className="font-semibold font-mono text-slate-800 text-xs">
                    {profile.healthInsuranceNumber || "—"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Dân tộc</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {profile.ethnicity || "Kinh"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Quốc tịch</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {profile.nationality || "Việt Nam"}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Nghề nghiệp</span>
                  <span className="font-semibold text-slate-800 text-xs">
                    {profile.occupation || "—"}
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-3 pt-1 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400 block">Địa chỉ cư trú</span>
                  <div className="flex items-start gap-1.5 mt-0.5 text-slate-800 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{profile.address || profile.streetAddress || "Chưa cập nhật địa chỉ"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. THỂ TRẠNG & CHỈ SỐ Y BẠ (BẢNG TỐI GIẢN) */}
            <div className="border-t border-slate-100 pt-3.5 space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                <span>Chỉ số thể trạng & Tiền sử y tế</span>
              </h4>

              {/* Bảng 4 chỉ số y bạ chuẩn tối giản */}
              <div className="border border-slate-200 rounded divide-x divide-slate-200 grid grid-cols-4 bg-white text-center py-2.5">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Chiều cao</span>
                  <span className="text-xs font-bold text-slate-900 mt-0.5 block">{profile.height ? `${profile.height} cm` : "—"}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Cân nặng</span>
                  <span className="text-xs font-bold text-slate-900 mt-0.5 block">{profile.weight ? `${profile.weight} kg` : "—"}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">BMI</span>
                  <span className="text-xs font-bold text-slate-900 mt-0.5 block">
                    {bmiValue ? `${bmiValue}` : "—"}
                    {bmiHighlight && <span className="text-[10px] font-medium text-slate-500 ml-1">({bmiHighlight})</span>}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Nhóm máu</span>
                  <span className="text-xs font-bold text-slate-900 mt-0.5 block">
                    {profile.bloodGroup ? `${profile.bloodGroup}` : "—"}
                  </span>
                </div>
              </div>

              {/* Tiền sử y tế dạng Badge / Pill Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block">Tiền sử bệnh lý</span>
                  {renderTags(profile.medicalHistory, false, "Chưa ghi nhận bệnh lý mạn tính")}
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block">Tiền sử dị ứng</span>
                  {renderTags(profile.allergies, true, "Chưa ghi nhận tiền sử dị ứng")}
                </div>
              </div>
            </div>

            <ProfileHealthFields value={profile} gender={profile.gender} />

            {/* 3. NGƯỜI GIÁM HỘ (NẾU CÓ) */}
            {(profile.guardianName || profile.guardianPhone) && (
              <div className="border-t border-slate-100 pt-3.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Người giám hộ (Bệnh nhân dưới 15 tuổi)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Họ và tên</span>
                    <span className="font-semibold text-slate-800 text-xs">{profile.guardianName || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Số điện thoại</span>
                    <span className="font-semibold font-mono text-slate-800 text-xs">{profile.guardianPhone || "—"}</span>
                  </div>
                  {profile.guardianRelationship && (
                    <div>
                      <span className="text-[11px] text-slate-400 block">Quan hệ</span>
                      <span className="font-semibold text-slate-800 text-xs">{profile.guardianRelationship}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* EDIT MODE */
          <div className="overflow-y-auto pr-1 space-y-3.5 flex-1 text-xs">
            {editError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <InputField label="Họ và tên" value={editForm.fullName || ""} onChange={(v) => setEditForm((p) => ({ ...p, fullName: v }))} required />
              <InputField label="Ngày sinh" type="date" value={editForm.dateOfBirth || ""} onChange={(v) => setEditForm((p) => ({ ...p, dateOfBirth: v }))} required />

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Giới tính</label>
                <select
                  value={editForm.gender || ""}
                  onChange={(e) => setEditForm((p) => ({ ...p, gender: e.target.value as any }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="">Chọn giới tính</option>
                  <option value="MALE">Nam</option>
                  <option value="FEMALE">Nữ</option>
                  <option value="OTHER">Khác</option>
                </select>
              </div>

              <InputField label="Số điện thoại" type="tel" value={editForm.phoneNumber || ""} onChange={(v) => setEditForm((p) => ({ ...p, phoneNumber: v.replace(/\D/g, "").slice(0, 11) }))} placeholder="090..." mono />
              <InputField
                label="Số CCCD / Hộ chiếu"
                value={editForm.nationalId || ""}
                onChange={(v) => setEditForm((p) => ({ ...p, nationalId: v.replace(/\D/g, "").slice(0, 12) }))}
                required={!isMinor}
                note={isMinor ? "(Trẻ em không bắt buộc)" : undefined}
                mono
              />
              <InputField label="Mã BHYT / BHXH" value={editForm.healthInsuranceNumber || ""} onChange={(v) => setEditForm((p) => ({ ...p, healthInsuranceNumber: v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15) }))} mono />
              <InputField label="Nghề nghiệp" value={editForm.occupation || ""} onChange={(v) => setEditForm((p) => ({ ...p, occupation: v }))} />
              <InputField label="Dân tộc" value={editForm.ethnicity || ""} onChange={(v) => setEditForm((p) => ({ ...p, ethnicity: v }))} />

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Tỉnh / Thành phố</label>
                <select
                  value={editForm.provinceCode || ""}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="">Chọn Tỉnh/Thành</option>
                  {provincesList.map((p) => (
                    <option key={p.code} value={p.code}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Phường / Xã</label>
                <select
                  value={editForm.wardCode || ""}
                  disabled={!editForm.provinceCode}
                  onChange={(e) => handleWardChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 disabled:bg-slate-50 disabled:cursor-not-allowed"
                >
                  <option value="">Chọn Phường/Xã</option>
                  {wardsList.map((w) => (
                    <option key={w.code} value={w.code}>{w.name}</option>
                  ))}
                </select>
              </div>

              <InputField label="Địa chỉ cụ thể (Số nhà, tên đường)" value={editForm.streetAddress || ""} onChange={(v) => setEditForm((p) => ({ ...p, streetAddress: v }))} span2 />

              {/* Giám hộ nếu dưới 15 tuổi */}
              {isMinor && (
                <div className="col-span-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 p-3.5 space-y-2 mt-1">
                  <p className="text-xs font-bold text-emerald-800">Thông tin người giám hộ (dưới 15 tuổi)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <InputField label="Họ tên giám hộ" value={editForm.guardianName || ""} onChange={(v) => setEditForm((p) => ({ ...p, guardianName: v }))} required />
                    <InputField label="SĐT giám hộ" type="tel" value={editForm.guardianPhone || ""} onChange={(v) => setEditForm((p) => ({ ...p, guardianPhone: v.replace(/\D/g, "").slice(0, 11) }))} required mono />
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Quan hệ <span className="text-rose-500">*</span></label>
                      <select
                        value={editForm.guardianRelationship || ""}
                        onChange={(e) => setEditForm((p) => ({ ...p, guardianRelationship: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-600"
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

              {/* Thể trạng & Tiền sử */}
              <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-3 mt-1">
                <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Thông tin thể trạng & Tiền sử sức khỏe</span>
                  <span className="text-[10px] font-normal text-slate-400 ml-auto">(Tùy chọn)</span>
                </p>

                <div className="grid grid-cols-3 gap-2.5">
                  <InputField label="Chiều cao (cm)" type="number" value={editForm.height || ""} onChange={(v) => setEditForm((p) => ({ ...p, height: v }))} placeholder="170" />
                  <InputField label="Cân nặng (kg)" type="number" value={editForm.weight || ""} onChange={(v) => setEditForm((p) => ({ ...p, weight: v }))} placeholder="65" />
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Nhóm máu</label>
                    <select
                      value={editForm.bloodGroup || ""}
                      onChange={(e) => setEditForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-emerald-600"
                    >
                      <option value="">Chưa rõ</option>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Tiền sử bệnh lý mạn tính</label>
                  <input
                    type="text"
                    value={editForm.medicalHistory || ""}
                    onChange={(e) => setEditForm((p) => ({ ...p, medicalHistory: e.target.value }))}
                    placeholder="Tăng huyết áp, Đái tháo đường..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-600"
                  />
                  <div className="flex flex-wrap gap-1 pt-1.5">
                    {["Tăng huyết áp", "Đái tháo đường", "Tim mạch", "Dạ dày", "Hen suyễn"].map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setEditForm((p) => {
                          const cur = p.medicalHistory || ""
                          return cur.includes(cond) ? p : { ...p, medicalHistory: cur ? `${cur}, ${cond}` : cond }
                        })}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition cursor-pointer"
                      >
                        + {cond}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Tiền sử dị ứng</label>
                  <input
                    type="text"
                    value={editForm.allergies || ""}
                    onChange={(e) => setEditForm((p) => ({ ...p, allergies: e.target.value }))}
                    placeholder="Dị ứng Penicillin, Aspirin..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-600"
                  />
                  <div className="flex flex-wrap gap-1 pt-1.5">
                    {["Không có dị ứng", "Penicillin / Amoxicillin", "Aspirin / NSAID", "Hải sản"].map((allg) => (
                      <button
                        key={allg}
                        type="button"
                        onClick={() => setEditForm((p) => {
                          if (allg === "Không có dị ứng") return { ...p, allergies: "Không có dị ứng" }
                          const cur = (p.allergies || "").replace("Không có dị ứng", "").trim()
                          return cur.includes(allg) ? p : { ...p, allergies: cur ? `${cur}, ${allg}` : allg }
                        })}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition cursor-pointer"
                      >
                        + {allg}
                      </button>
                    ))}
                  </div>
                </div>
                <ProfileHealthFields value={editForm} gender={editForm.gender}
                  onChange={patch => setEditForm(prev => ({ ...prev, ...patch }))} />
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={startEdit}
                className="inline-flex items-center gap-1.5 rounded bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition shadow-xs cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Chỉnh sửa hồ sơ</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Đóng
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
                className="rounded border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Hủy bỏ
              </button>
              <Button size="sm" isLoading={isSaving} onClick={handleSave} className="text-xs px-5">
                Lưu thay đổi
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
