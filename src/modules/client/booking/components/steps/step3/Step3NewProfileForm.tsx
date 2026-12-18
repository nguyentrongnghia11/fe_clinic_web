"use client"

import React, { useEffect, useId, useState } from "react"
import { User, Activity, X } from "lucide-react"
import { PRIVACY_POLICY_INTRO, PRIVACY_POLICY_SECTIONS } from "../../../../common/constants/privacyPolicy"
import { Button } from "../../../../common/components/ui/Button"
import DocumentCodeScanner from "../../modals/DocumentCodeScanner"
import type { ScannedDocument } from "../../../utils/documentQrParser"
import type { ProfileHealthInfo } from "../../../models/profile-health.model"
import type { ProfileSaveError } from "../../../hooks/usePatientProfiles"
import { isMinor as checkIsMinor } from "../../../utils/bookingHelpers"
import ProfileHealthFields from "../../ProfileHealthFields"

type FieldError = { id: string; message: string }

function invalidFieldAttributes(error?: FieldError) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error?.id,
  }
}

function FieldErrorMessage({ error }: { error?: FieldError }) {
  return error ? (
    <span id={error.id} role="alert" className="block text-xs font-medium text-red-600">
      {error.message}
    </span>
  ) : null
}

function FormField({
  label,
  value,
  onChange,
  required,
  type = "text",
  placeholder,
  mono,
  note,
  span2,
  error,
}: {
  label: string
  value: string | number
  onChange: (v: string) => void
  required?: boolean
  type?: string
  placeholder?: string
  mono?: boolean
  note?: string
  span2?: boolean
  error?: FieldError
}) {
  return (
    <label className={`space-y-1 text-xs font-semibold text-slate-700 block ${span2 ? "sm:col-span-2" : ""}`}>
      <span>
        {label} {required ? <span className="text-red-500">*</span> : note ? <span className="text-slate-400 font-normal text-[11px]">{note}</span> : null}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        {...invalidFieldAttributes(error)}
        className={`w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none transition ${mono ? "font-mono" : ""} shadow-2xs aria-invalid:border-red-500`}
      />
      <FieldErrorMessage error={error} />
    </label>
  )
}

export interface NewProfileData extends ProfileHealthInfo {
  fullName: string
  dateOfBirth: string
  gender: "MALE" | "FEMALE" | "OTHER" | ""
  phoneNumber: string
  relationshipToAccount: string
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

export interface Step3NewProfileFormProps {
  newProfile: NewProfileData
  setNewProfile: React.Dispatch<React.SetStateAction<NewProfileData>>
  createProfile: (onError: (error: ProfileSaveError) => void) => void
  onCancel: () => void
  pending: boolean
  handleScannedDocument: (data: ScannedDocument) => void
  provincesList: Array<{ code: string; name: string }>
  wardsList: Array<{ code: string; name: string }>
  handleProvinceChange: (code: string) => void
  handleWardChange: (code: string) => void
}

export default function Step3NewProfileForm({
  newProfile,
  setNewProfile,
  createProfile,
  onCancel,
  pending,
  handleScannedDocument,
  provincesList,
  wardsList,
  handleProvinceChange,
  handleWardChange,
}: Step3NewProfileFormProps) {
  const isMinor = checkIsMinor(newProfile.dateOfBirth)
  const errorId = useId()
  const [saveError, setSaveError] = useState<ProfileSaveError | null>(null)
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
  const [policyError, setPolicyError] = useState("")
  const [showPolicyModal, setShowPolicyModal] = useState(false)

  useEffect(() => {
    if (!saveError) return
    const message = document.getElementById(errorId)
    if (!message) return

    const label = message.closest("label")
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const scrollTarget = label ?? message
    scrollTarget.scrollIntoView({ block: "center", behavior: reduceMotion ? "instant" : "smooth" })
    label?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: true })
  }, [errorId, saveError])

  const fieldError = (field: NonNullable<ProfileSaveError["field"]>): FieldError | undefined =>
    saveError?.field === field ? { id: errorId, message: saveError.message } : undefined

  return (
    <div className="space-y-5" onChange={(event) => {
      if (event.target instanceof HTMLElement && event.target.getAttribute("aria-invalid") === "true") {
        setSaveError(null)
      }
    }}>
      {/* 1. Smart Scanner Card */}
      <DocumentCodeScanner onScanned={(document) => {
        setSaveError(null)
        handleScannedDocument(document)
      }} />

      {/* 2. Group 1: Thông tin cá nhân & Hành chính */}
      <div className="rounded-lg border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs">
            <User className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Thông tin cá nhân & Liên hệ
          </h3>
        </div>

        <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
          <FormField
            label="Họ và tên"
            error={fieldError("fullName")}
            value={newProfile.fullName}
            onChange={(v) => setNewProfile((p) => ({ ...p, fullName: v }))}
            placeholder="Họ và tên đầy đủ"
            required
          />
          <FormField
            label="Số điện thoại"
            error={fieldError("phoneNumber")}
            type="tel"
            value={newProfile.phoneNumber}
            onChange={(v) => setNewProfile((p) => ({ ...p, phoneNumber: v.replace(/\D/g, "").slice(0, 11) }))}
            placeholder="090..."
            mono
            required
          />
          <FormField
            label="Ngày sinh"
            error={fieldError("dateOfBirth")}
            type="date"
            value={newProfile.dateOfBirth}
            onChange={(v) => setNewProfile((p) => ({ ...p, dateOfBirth: v }))}
            required
          />

          {/* Giới tính */}
          <label className="space-y-1 text-xs font-semibold text-slate-700 block">
            <span>
              Giới tính <span className="text-red-500">*</span>
            </span>
            <select
              {...invalidFieldAttributes(fieldError("gender"))}
              value={newProfile.gender}
              onChange={(e) => setNewProfile((value) => ({ ...value, gender: e.target.value as typeof value.gender }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none transition shadow-2xs aria-invalid:border-red-500"
            >
              <option value="">Chọn giới tính</option>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
              <option value="OTHER">Khác</option>
            </select>
            <FieldErrorMessage error={fieldError("gender")} />
          </label>

          {/* Mối quan hệ */}
          <label className="space-y-1 text-xs font-semibold text-slate-700 block">
            <span>
              Mối quan hệ <span className="text-red-500">*</span>
            </span>
            <select
              {...invalidFieldAttributes(fieldError("relationshipToAccount"))}
              value={newProfile.relationshipToAccount}
              onChange={(e) => setNewProfile((value) => ({ ...value, relationshipToAccount: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none transition shadow-2xs aria-invalid:border-red-500"
            >
              <option value="SELF">Bản thân</option>
              <option value="CHILD">Con</option>
              <option value="PARENT">Cha / mẹ</option>
              <option value="SPOUSE">Vợ / chồng</option>
              <option value="OTHER">Người thân khác</option>
            </select>
            <FieldErrorMessage error={fieldError("relationshipToAccount")} />
          </label>

          <FormField
            label="Số CCCD / Hộ chiếu"
            error={fieldError("nationalId")}
            value={newProfile.nationalId}
            onChange={(v) => setNewProfile((p) => ({ ...p, nationalId: v.replace(/\D/g, "").slice(0, 12) }))}
            required={!isMinor}
            note={isMinor ? "(Trẻ em không bắt buộc)" : undefined}
            placeholder={!isMinor ? "12 chữ số CCCD (bắt buộc)" : "12 chữ số (nếu có)"}
            mono
          />
          <FormField
            label="Mã BHYT / BHXH"
            error={fieldError("healthInsuranceNumber")}
            value={newProfile.healthInsuranceNumber}
            onChange={(v) => setNewProfile((p) => ({ ...p, healthInsuranceNumber: v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15) }))}
            placeholder="15 ký tự"
            mono
          />
          <FormField
            label="Nghề nghiệp"
            error={fieldError("occupation")}
            value={newProfile.occupation}
            onChange={(v) => setNewProfile((p) => ({ ...p, occupation: v }))}
            placeholder="Nhân viên văn phòng, Học sinh..."
          />
          <FormField
            label="Dân tộc"
            error={fieldError("ethnicity")}
            value={newProfile.ethnicity}
            onChange={(v) => setNewProfile((p) => ({ ...p, ethnicity: v }))}
            placeholder="Kinh, Tày, Thái..."
          />
          <FormField
            label="Quốc tịch"
            error={fieldError("nationality")}
            value={newProfile.nationality}
            onChange={(v) => setNewProfile((p) => ({ ...p, nationality: v }))}
            placeholder="Việt Nam"
          />

          {/* Tỉnh / Thành phố */}
          <label className="space-y-1 text-xs font-semibold text-slate-700 block">
            <span>
              Tỉnh / Thành phố <span className="text-red-500">*</span>
            </span>
            <select
              {...invalidFieldAttributes(fieldError("provinceCode"))}
              value={newProfile.provinceCode}
              onChange={(e) => handleProvinceChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none transition shadow-2xs aria-invalid:border-red-500"
            >
              <option value="">Chọn Tỉnh/Thành</option>
              {provincesList.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
            <FieldErrorMessage error={fieldError("provinceCode")} />
          </label>

          {/* Phường / Xã */}
          <label className="space-y-1 text-xs font-semibold text-slate-700 block">
            <span>
              Phường / Xã <span className="text-red-500">*</span>
            </span>
            <select
              {...invalidFieldAttributes(fieldError("wardCode"))}
              value={newProfile.wardCode}
              disabled={!newProfile.provinceCode}
              onChange={(e) => handleWardChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none transition disabled:bg-slate-50 disabled:cursor-not-allowed shadow-2xs aria-invalid:border-red-500"
            >
              <option value="">Chọn Phường/Xã</option>
              {wardsList.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.name}
                </option>
              ))}
            </select>
            <FieldErrorMessage error={fieldError("wardCode")} />
          </label>

          <FormField
            label="Địa chỉ cụ thể (Số nhà, tên đường, xóm...)"
            error={fieldError("streetAddress")}
            value={newProfile.streetAddress}
            onChange={(v) => setNewProfile((p) => ({ ...p, streetAddress: v }))}
            placeholder="Số nhà, đường, thôn/xóm..."
            required
            span2
          />
        </div>
      </div>

      {/* 3. Giám hộ nếu dưới 15 tuổi */}
      {isMinor && (
        <div className="rounded-lg border border-amber-200/80 bg-amber-50/30 p-5 shadow-2xs space-y-3.5">
          <div>
            <p className="text-xs font-bold text-amber-950">
              Thông tin người giám hộ (Bệnh nhân dưới 15 tuổi)
            </p>
            <p className="text-[11px] text-amber-800/80 mt-0.5 font-medium">
              Quy định y tế bắt buộc khai báo người bảo hộ đối với bệnh nhân dưới 15 tuổi.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <FormField
              label="Họ tên giám hộ"
              error={fieldError("guardianName")}
              value={newProfile.guardianName}
              onChange={(v) => setNewProfile((p) => ({ ...p, guardianName: v }))}
              placeholder="Họ tên"
              required
            />
            <FormField
              label="SĐT giám hộ"
              error={fieldError("guardianPhone")}
              type="tel"
              value={newProfile.guardianPhone}
              onChange={(v) => setNewProfile((p) => ({ ...p, guardianPhone: v.replace(/\D/g, "").slice(0, 11) }))}
              placeholder="SĐT"
              mono
              required
            />
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              <span>
                Quan hệ <span className="text-red-500">*</span>
              </span>
              <select
                {...invalidFieldAttributes(fieldError("guardianRelationship"))}
                value={newProfile.guardianRelationship}
                onChange={(e) => setNewProfile((v) => ({ ...v, guardianRelationship: e.target.value }))}
                className="w-full rounded-lg border border-amber-200/80 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none aria-invalid:border-red-500"
              >
                <option value="">Chọn quan hệ</option>
                <option value="FATHER">Cha (Bố)</option>
                <option value="MOTHER">Mẹ</option>
                <option value="GRANDPARENT">Ông / bà</option>
                <option value="SIBLING">Anh / chị / em</option>
                <option value="OTHER">Khác</option>
              </select>
              <FieldErrorMessage error={fieldError("guardianRelationship")} />
            </label>
          </div>
        </div>
      )}

      {/* 4. Thông tin sức khỏe & Tiền sử bệnh lý (Tùy chọn) */}
      <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Thông tin thể trạng & Tiền sử sức khỏe</span>
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
              Không bắt buộc · Giúp bác sĩ nắm bắt tiền sử y khoa và đưa ra chẩn đoán chính xác hơn
            </p>
          </div>
          <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md">
            Tùy chọn
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <FormField
            label="Chiều cao (cm)"
            error={fieldError("height")}
            type="number"
            value={newProfile.height || ""}
            onChange={(v) => setNewProfile((p) => ({ ...p, height: v }))}
            placeholder="Ví dụ: 170"
          />
          <FormField
            label="Cân nặng (kg)"
            error={fieldError("weight")}
            type="number"
            value={newProfile.weight || ""}
            onChange={(v) => setNewProfile((p) => ({ ...p, weight: v }))}
            placeholder="Ví dụ: 65"
          />
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            <span>Nhóm máu</span>
            <select
              {...invalidFieldAttributes(fieldError("bloodGroup"))}
              value={newProfile.bloodGroup || ""}
              onChange={(e) => setNewProfile((val) => ({ ...val, bloodGroup: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none aria-invalid:border-red-500"
            >
              <option value="">Chưa xác định</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
            <FieldErrorMessage error={fieldError("bloodGroup")} />
          </label>
        </div>

        {(() => {
          const h = Number(newProfile.height)
          const w = Number(newProfile.weight)
          if (h > 50 && w > 10) {
            const bmi = +(w / ((h / 100) * (h / 100))).toFixed(1)
            const badge =
              bmi < 18.5
                ? { text: "Thiếu cân", color: "text-sky-700 bg-sky-50 border-sky-200" }
                : bmi < 23
                ? { text: "Thể trạng bình thường", color: "text-emerald-700 bg-emerald-50 border-emerald-200" }
                : bmi < 25
                ? { text: "Thừa cân nhẹ (Tiền béo phì)", color: "text-amber-700 bg-amber-50 border-amber-200" }
                : { text: "Béo phì", color: "text-rose-700 bg-rose-50 border-rose-200" }
            return (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-slate-200/80 text-xs">
                <span className="text-slate-500 font-medium">Chỉ số BMI ước tính:</span>
                <span className="font-bold text-slate-900 font-mono text-sm">{bmi}</span>
                <span className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${badge.color}`}>
                  {badge.text}
                </span>
              </div>
            )
          }
          return null
        })()}

        {/* Tiền sử bệnh lý & Dị ứng */}
        {(["medicalHistory", "allergies"] as const).map((field) => {
          const isMed = field === "medicalHistory"
          const chips = isMed
            ? [
                "Tăng huyết áp",
                "Đái tháo đường",
                "Tim mạch",
                "Đau dạ dày / Trào ngược",
                "Hen suyễn",
                "Thoái hóa khớp",
                "Rối loạn mỡ máu",
                "Viêm gan B",
              ]
            : [
                "Không có tiền sử dị ứng",
                "Kháng sinh Penicillin / Amoxicillin",
                "Kháng viêm NSAID (Aspirin, Ibuprofen)",
                "Hải sản / Tôm cua",
                "Phấn hoa / Bụi nhà",
                "Thuốc cản quang / Thuốc tê",
              ]
          return (
            <div key={field} className="space-y-1.5">
              <label className="space-y-1 text-xs font-semibold text-slate-700 block">
                <span>{isMed ? "Tiền sử bệnh lý mạn tính" : "Tiền sử dị ứng (Thuốc, thức ăn, thời tiết...)"}</span>
                <textarea
                  rows={2}
                  value={newProfile[field] || ""}
                  onChange={(e) => setNewProfile((val) => ({ ...val, [field]: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 outline-none resize-none"
                  placeholder={
                    isMed
                      ? "Ví dụ: Tăng huyết áp 3 năm, Đái tháo đường type 2..."
                      : "Ví dụ: Dị ứng Penicillin, dị ứng hải sản..."
                  }
                />
              </label>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-slate-400 font-medium mr-1">Gợi ý chọn nhanh:</span>
                {chips.map((item) => {
                  const curVal = newProfile[field] || ""
                  const isSelected = curVal.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setNewProfile((prev) => {
                          if (field === "allergies" && item === "Không có tiền sử dị ứng") {
                            return { ...prev, allergies: "Không có tiền sử dị ứng" }
                          }
                          let cur = (prev[field] || "").replace("Không có tiền sử dị ứng", "").trim()
                          const updated = cur.includes(item)
                            ? cur.replace(new RegExp(`(^|,\\s*)${item}`, "g"), "").replace(/^,\\s*/, "").trim()
                            : cur
                            ? `${cur}, ${item}`
                            : item
                          return { ...prev, [field]: updated }
                        })
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer border ${
                        isSelected
                          ? isMed
                            ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold"
                            : "bg-amber-100 text-amber-900 border-amber-300 font-semibold"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {isSelected ? item : `+ ${item}`}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
        <ProfileHealthFields value={newProfile} gender={newProfile.gender}
          onChange={patch => setNewProfile(prev => ({ ...prev, ...patch }))} />
      </div>

      {/* 5. Xác nhận đồng ý cung cấp thông tin & Form Footer Actions */}
      <div className="mt-6 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5">
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={acceptedPolicy}
            onChange={(e) => {
              setAcceptedPolicy(e.target.checked)
              if (e.target.checked) setPolicyError("")
            }}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#28a745] cursor-pointer shrink-0"
          />
          <span className="text-xs text-slate-600 leading-relaxed">
            Tôi xác nhận thông tin cung cấp là chính xác và đồng ý cho VitaCare Clinic thu thập, xử lý dữ liệu cá nhân &amp; hồ sơ sức khỏe để phục vụ khám chữa bệnh theo{" "}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                setShowPolicyModal(true)
              }}
              className="font-semibold text-[#28a745] hover:text-[#218838] underline underline-offset-2 cursor-pointer"
            >
              Chính sách bảo mật thông tin (2026)
            </button>
            . <span className="text-red-500">*</span>
          </span>
        </label>
        {policyError && (
          <p role="alert" className="mt-1.5 pl-6 text-xs font-medium text-red-600">
            {policyError}
          </p>
        )}
      </div>

      {saveError && !saveError.field && <FieldErrorMessage error={{ id: errorId, message: saveError.message }} />}
      <div className="mt-6 pt-5 border-t border-slate-200/80 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={onCancel}
          className="text-slate-600 hover:text-slate-900 !rounded-lg cursor-pointer"
        >
          ← Hủy bỏ
        </Button>
        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={pending}
          onClick={() => {
            if (!acceptedPolicy) {
              setPolicyError("Vui lòng tick xác nhận đồng ý cung cấp và bảo mật thông tin trước khi lưu hồ sơ.")
              return
            }
            setPolicyError("")
            setSaveError(null)
            createProfile(setSaveError)
          }}
          isLoading={pending}
          className="px-7 !rounded-lg cursor-pointer"
        >
          Lưu hồ sơ bệnh nhân
        </Button>
      </div>
      {/* Modal xem nhanh Chính sách bảo mật thông tin ngay trong trang */}
      {showPolicyModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowPolicyModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-privacy-policy-title"
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col border border-slate-100 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-100">
              <h3 id="profile-privacy-policy-title" className="text-base font-bold text-slate-900">
                Chính sách bảo mật &amp; Dữ liệu y tế cá nhân (2026)
              </h3>
              <button
                type="button"
                onClick={() => setShowPolicyModal(false)}
                aria-label="Đóng"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-4 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>{PRIVACY_POLICY_INTRO}</p>
              {PRIVACY_POLICY_SECTIONS.map((section) => (
                <div key={section.key} className="space-y-1.5">
                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{section.title}</h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowPolicyModal(false)}
                className="!rounded-lg cursor-pointer"
              >
                Đóng
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  setAcceptedPolicy(true)
                  setPolicyError("")
                  setShowPolicyModal(false)
                }}
                className="!rounded-lg cursor-pointer"
              >
                Tôi đã đọc &amp; Đồng ý
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
